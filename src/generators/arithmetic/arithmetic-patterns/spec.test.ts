import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {getRandomState, setSeed} from '../../../lib/random.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {extractConfig, findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {patternProfiles} from './range-profile.ts';
import {patternQuantities} from './domain.ts';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {ArithmeticPatternsGenerator} from './generator.ts';
import {ArithmeticPatternsGeneratorSchema, spec} from './spec.ts';

describe('ArithmeticPatternsGenerator spec integration', () => {
    const generator = new ArithmeticPatternsGenerator();

    it('selects a feasible operation for small-band requests without an operation label', () => {
        for (const labels of [[Scope.NumbersSmaller10], [Scope.NumbersSmaller20],
            [Scope.NumbersSmaller100, Area.AssociativeLaw], [Scope.NumbersSmaller20, Scope.NumbersWithZero]]) {
            for (let seed = 0; seed < 32; seed++) {
                setSeed(seed);
                const resolved = extractConfig(ArithmeticPatternsGeneratorSchema, labels);
                const data = generator.generate(resolved.config)!.data;
                expect(hasCanonicalRangeWitness(patternQuantities(data), resolved.config.profile!.range)).toBe(true);
                for (const label of labels) expect(resolved.resolvedLabels).toContain(label);
            }
        }
    });

    it('resolves every exact operation, relation, law, range and width bundle identically in both paths', () => {
        const schema = ArithmeticPatternsGeneratorSchema;
        expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
        for (const {labels, value} of patternProfiles) {
            const direct = extractConfig(schema, labels);
            const [domain] = normalizeSchemaChoices(schema, labels, 'generator');
            expect(domain!.alternatives).toHaveLength(1);
            const planned = resolveSchemaChoices(schema, labels, {profile: labels});
            expect(planned.config).toEqual({profile: value});
            expect(direct.config).toEqual(planned.config);
            expect(new Set(direct.resolvedLabels)).toEqual(new Set(labels));
        }
    });

    it('rejects impossible mathematical profiles before generation', () => {
        for (const labels of [[Area.Addition, Area.DistributiveLaw],
            [Area.Addition, Area.CommutativeLaw, Area.AssociativeLaw],
            [Area.Addition, Scope.ThreeDigitLargestOperand],
            [Area.Multiplication, Scope.NumbersSmaller10000, Scope.SingleDigitLargestOperand]]) {
            expect(() => extractConfig(generator.schema, labels)).toThrow();
        }
    });

    it('keeps only invariant numeric scopes in general capabilities', () => {
        expect(spec.generalLabels).toEqual([
            Scope.IntegerNumbers,
            Scope.Base10,
            Scope.NumbersWithoutNegatives,
            Scope.TwoOperands, Scope.SingleDigitSmallestOperand
        ]);
    });

    it.each([
        [[Area.PatternGeneration], 'recurrence'],
        [[Area.EmergentFeatureRecognition], 'recurrence'],
        [[Area.PatternGeneration, Area.EmergentFeatureRecognition], 'recurrence']
    ] as const)('resolves %j to the %s canonical model', (patternAreas, model) => {
        setSeed(17);
        const stub = generateWithLabels(generator, [
            Area.Addition,
            ...patternAreas,
            Ability.ProcedureExecution,
            Ability.ConceptClassification
        ])!;

        expect(stub.data.kind).toBe(model);
        expect(stub.labels).toContain(Area.Addition);
        expect(stub.labels).toEqual(expect.arrayContaining([...patternAreas]));
        if (patternAreas.includes(Area.EmergentFeatureRecognition as never)) expect(stub.data.selectedTermIndex).toBe(3);
        expect(stub.labels).not.toContain(Ability.ProcedureExecution);
        expect(stub.labels).not.toContain(Ability.ConceptClassification);
    });

    it.each([
        [Area.Addition, Area.CommutativeLaw, 'commutative'],
        [Area.Addition, Area.AssociativeLaw, 'associative'],
        [Area.Multiplication, Area.CommutativeLaw, 'commutative'],
        [Area.Multiplication, Area.AssociativeLaw, 'associative'],
        [Area.Multiplication, Area.DistributiveLaw, 'distributive']
    ] as const)('preserves the %s %s mathematical witness', (operation, law, propertyLaw) => {
        setSeed(29);
        const stub = generateWithLabels(generator, [
            operation,
            law,
            Area.EmergentFeatureRecognition,
            Ability.ProcedureUnderstanding,
            Ability.TextualArticulation
        ])!;

        expect(stub.data.kind).toBe('recurrence');
        if (stub.data.kind !== 'recurrence') throw new Error('Expected a recurrence.');
        expect(stub.data.lawWitness?.law).toBe(propertyLaw);
        expect(stub.data.selectedTermIndex).toBeUndefined();
        expect(stub.data.lawWitness?.result).toBeTypeOf('number');
        expect(stub.labels).toEqual(expect.arrayContaining([
            operation,
            law
        ]));
        expect(stub.labels).not.toContain(Ability.ProcedureUnderstanding);
        expect(stub.labels).not.toContain(Ability.TextualArticulation);
    });

    it('labels every assessed recurrence and law expression without consuming entropy', () => {
        for (const [operation, law, expected] of [
            [Area.Addition, undefined, []], [Area.Addition, Area.CommutativeLaw, []],
            [Area.Addition, Area.AssociativeLaw, [Scope.ThreeOperands]],
            [Area.Multiplication, Area.AssociativeLaw, [Scope.ThreeOperands]],
            [Area.Multiplication, Area.DistributiveLaw, [Scope.ThreeOperands, Scope.FourOperands]]
        ] as const) {
            const labels = [operation, ...(law ? [law] : [])];
            setSeed(84); const original = extractConfig(generator.schema, labels);
            const state = getRandomState();
            setSeed(84); const annotated = extractConfig(generator.schema, labels, {spec, owner: 'generator'});
            expect(annotated.config).toEqual(original.config);
            expect(getRandomState()).toBe(state);
            expect(new Set(annotated.resolvedLabels.filter(label => [Scope.ThreeOperands, Scope.FourOperands].includes(label as never))))
                .toEqual(new Set(expected));
            setSeed(84);
            expect(generateWithLabels(generator, labels)!.labels).toEqual(annotated.resolvedLabels);
            const data = generator.generate(annotated.config)!.data;
            const constant = data.recurrence.kind === 'position-multiple' ? data.recurrence.factor : data.recurrence.operand;
            expect(constant).toBeLessThan(10);
            if (data.lawWitness?.law === 'associative') expect(data.lawWitness.operands).toHaveLength(3);
            if (data.lawWitness?.law === 'distributive') {
                expect([data.lawWitness.multiplier, ...data.lawWitness.addends]).toHaveLength(3);
                expect(data.lawWitness.addends.flatMap(addend => [data.lawWitness!.law === 'distributive' ? data.lawWitness!.multiplier : 0, addend])).toHaveLength(4);
            }
        }
    });

    it('rejects zero absence on the zero-bearing distributive profile', () => {
        const labels = [Area.Multiplication, Area.DistributiveLaw, Scope.NumbersWithoutZero];
        const result = planModelCompatibility({id: 'distributive-without-zero', labels},
            {generatorId: spec.generatorId, generalLabels: spec.generalLabels,
                schema: generator.schema, spec},
            {viewId: 'neutral', generalLabels: [], schema: {}, spec: {viewId: 'neutral', generalLabels: []}});
        expect(result).toMatchObject({supported: false, reason: 'empty-domain'});
        expect(() => generateWithLabels(generator, labels)).toThrow();
    });

    it('completes a zero request with the actual zero-bearing profile', () => {
        setSeed(0);
        const stub = generateWithLabels(generator, [Area.Multiplication, Scope.NumbersWithZero])!;
        expect(stub.data.terms).toContain(0);
        expect(stub.data.lawWitness?.law).toBe('distributive');
        expect(stub.labels).toEqual(expect.arrayContaining([Area.DistributiveLaw, Scope.NumbersWithZero]));
        expect(stub.labels).not.toContain(Scope.NumbersWithoutZero);
    });

});
