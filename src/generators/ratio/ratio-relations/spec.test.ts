import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {getRandomState, setSeed} from '../../../lib/random.ts';
import {extractConfig, generateWithLabels} from '../../../lib/utils.ts';
import {resolveRangeFromLabels} from '../../../lib/ontology.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {RatioRelationsGenerator} from './generator.ts';
import {RatioRelationsGeneratorSchema, spec} from './spec.ts';

describe('ratio-relations capabilities', () => {
    it('supplies the existing native domain bound when the ratio-language target omits it', () => {
        const problem = generateWithLabels(new RatioRelationsGenerator(), [
            Area.RatioAntecedentInterpretation, Area.RatioConsequentInterpretation,
            Ability.Interpretation, Ability.TextualArticulation
        ])!;
        expect(problem.data.kind).toBe('ratio-relation');
        expect(problem.data.antecedent.value.numerator).toBeLessThan(100);
        expect(problem.data.consequent.value.numerator).toBeLessThan(100);
        expect(problem.labels).toEqual([Scope.NumbersSmaller100]);
    });

    it('preserves mathematical draws and random continuation for omitted and explicit bounds', () => {
        const previousSchema = {range: [[Scope.NumbersSmaller20, Scope.NumbersSmaller100], resolveRangeFromLabels]} as const;
        const generator = new RatioRelationsGenerator();
        for (const labels of [[], [Scope.NumbersSmaller20], [Scope.NumbersSmaller100]]) {
            for (let seed = 0; seed < 120; seed++) {
                setSeed(seed);
                const previous = generator.generate(extractConfig(previousSchema, labels).config);
                const previousState = getRandomState();
                setSeed(seed);
                const current = generator.generate(extractConfig(RatioRelationsGeneratorSchema, labels).config);
                expect(current).toEqual(previous);
                expect(getRandomState()).toBe(previousState);
            }
        }
    });

    it('admits only the original full-domain fallback while retaining explicit smaller requests', () => {
        for (const [request, expected] of [
            [[], Scope.NumbersSmaller100],
            [[Scope.NumbersSmaller20], Scope.NumbersSmaller20],
            [[Scope.NumbersSmaller100], Scope.NumbersSmaller100]
        ] as const) {
            const choices = normalizeSchemaChoices(RatioRelationsGeneratorSchema, request, 'generator')[0].alternatives;
            expect(choices.map(choice => choice.labels)).toEqual([[expected]]);
            const selected = resolveSchemaChoices(RatioRelationsGeneratorSchema, request, {range: [expected]});
            expect(selected.resolvedLabels).toEqual([expected]);
            expect(selected.config.range).toEqual(resolveRangeFromLabels([expected]));
        }
    });

    it.each([[Scope.NumbersSmaller20, 20], [Scope.NumbersSmaller100, 100]] as const)(
        'resolves the %s magnitude constraint', (label, max) => {
            setSeed(44);
            const problem = generateWithLabels(new RatioRelationsGenerator(), [label])!;
            expect(problem.labels).toContain(label);
            expect(problem.data.antecedent.value.numerator).toBeLessThan(max);
            expect(problem.data.consequent.value.numerator).toBeLessThan(max);
        }
    );

    it('owns ordered ratio mathematics without selecting a learner action', () => {
        expect(spec.generalLabels).toEqual([Area.RatioAntecedentInterpretation, Area.RatioConsequentInterpretation,
            Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero]);
        setSeed(18);
        const first = generateWithLabels(new RatioRelationsGenerator(), [Scope.NumbersSmaller20, Ability.Interpretation]);
        setSeed(18);
        expect(generateWithLabels(new RatioRelationsGenerator(), [Scope.NumbersSmaller20, Ability.TextualArticulation])).toEqual(first);
    });
});
