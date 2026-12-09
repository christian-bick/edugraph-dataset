import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {getRandomState, setSeed} from '../../lib/random.ts';
import {resolveSchemaChoices} from '../../lib/schema-choices.ts';
import {extractConfig, findSchemaFallbackContractIssues, generateWithLabels} from '../../lib/utils.ts';
import {FractionProductsGenerator} from './fraction-products/generator.ts';
import {FractionProductsGeneratorSchema} from './fraction-products/spec.ts';
import {FractionProductRelationsGenerator} from './fraction-product-relations/generator.ts';
import {FractionProductRelationsGeneratorSchema} from './fraction-product-relations/spec.ts';

const profiles = [
    ['fraction-partition-proper', [Area.Division, Area.FractionNumeratorInterpretation, Area.FractionDenominatorInterpretation,
        Scope.FractionNumbers, Scope.EqualShares, Scope.ProperFractions], [5,10,20,100], [5,10]],
    ['fraction-partition-improper', [Area.Division, Area.FractionNumeratorInterpretation, Area.FractionDenominatorInterpretation,
        Scope.FractionNumbers, Scope.EqualShares, Scope.ImproperFractions], [5,10,20,100,120], [5,10,20]],
    ['fraction-equation-proper', [Area.Equation, Scope.FractionNumbers, Scope.SingleFrameOfReference, Scope.ProperFractions], [5,10,20], [5,10]],
    ['fraction-equation-improper', [Area.Equation, Scope.FractionNumbers, Scope.SingleFrameOfReference, Scope.ImproperFractions], [5,10,20,100], [5,10,20]],
    ['mixed-equation', [Area.Equation, Scope.MixedNumbers, Scope.ImproperFractions, Scope.SingleFrameOfReference], [5,10,20,100], [5,10,20]]
] as const;
const rangeLabel = (upper: number) => Scope[`NumbersSmaller${upper}` as keyof typeof Scope];

for (const [family, schema, generator, column, rangeBounds] of [
    ['derivation', FractionProductsGeneratorSchema, new FractionProductsGenerator(), 2, [5,10,20,100,120]],
    ['relation', FractionProductRelationsGeneratorSchema, new FractionProductRelationsGenerator(), 3, [5,10,20]]
] as const) {
    describe(`${family} direct and planned product configuration`, () => {
        it.each(profiles)('%s resolves every complete cell without consuming entropy', (productProfile, labels, fineBounds, relationBounds) => {
            for (const upper of family === 'derivation' ? fineBounds : relationBounds) {
                const requested = [...labels, rangeLabel(upper)];
                setSeed(13); const direct = extractConfig(schema, requested), state = getRandomState();
                expect(direct.config.numberProfile).toMatchObject({shape: productProfile, upper});
                const planned = resolveSchemaChoices(schema, requested, {numberProfile: direct.resolvedLabels});
                expect(planned.config).toEqual(direct.config);
                expect(new Set(planned.resolvedLabels)).toEqual(new Set(direct.resolvedLabels));
                expect(getRandomState()).toBe(state);
            }
        });

        it('declares resolvable fallback choices', () => {
            expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
        });

        const requests: {name: string; labels: readonly string[]}[] = [
            {name: 'unqualified requests', labels: []},
            ...rangeBounds.map(upper => ({name: `range bound ${upper}`, labels: [rangeLabel(upper)]})),
            ...profiles.map(([name, labels]) => ({name, labels})),
            {name: 'fraction numbers', labels: [Scope.FractionNumbers]},
            {name: 'equations with fraction numbers', labels: [Area.Equation, Scope.FractionNumbers]},
            {name: 'equations with mixed numbers', labels: [Scope.MixedNumbers, Area.Equation]},
            {name: 'division into equal shares', labels: [Scope.EqualShares, Area.Division]}
        ];
        it.each(requests)('conditions direct fallbacks for $name', ({labels: requested}) => {
            for (let seed = 0; seed < 3; seed++) {
                setSeed(seed);
                const config = extractConfig(schema, [...requested]).config;
                const profile = profiles.find(([name]) => name === config.numberProfile!.shape)!;
                expect((profile[column] as readonly number[]).includes(config.numberProfile!.upper)).toBe(true);
                const explicit = rangeBounds.find(upper => requested.includes(rangeLabel(upper)));
                if (explicit !== undefined) expect(config.numberProfile!.upper).toBe(explicit);
                expect(() => generator.generate(config)).not.toThrow();
                setSeed(seed);
                const generated = family === 'derivation'
                    ? generateWithLabels(new FractionProductsGenerator(), [...requested])
                    : generateWithLabels(new FractionProductRelationsGenerator(), [...requested]);
                expect(generated!.data).toBeDefined();
            }
        });

        it('rejects unsupported profile and range combinations', () => {
            for (const [, labels, fineBounds, relationBounds] of profiles) {
                for (const upper of rangeBounds) {
                    if (((family === 'derivation' ? fineBounds : relationBounds) as readonly number[]).includes(upper)) continue;
                    expect(() => extractConfig(schema, [...labels, rangeLabel(upper)])).toThrow();
                }
            }
        });
    });
}
