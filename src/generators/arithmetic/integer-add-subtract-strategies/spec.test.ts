import {Ability, Area, Scope} from 'edugraph-ts';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {extractConfig, findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import * as rng from '../../../lib/random.ts';
import {IntegerAddSubtractStrategiesGenerator} from './generator.ts';
import {IntegerAddSubtractStrategiesGeneratorSchema as schema, spec, strategyChoices} from './spec.ts';
import {spec as viewSpec} from '../../../visuals/views/operations/operations-add-subtract-strategy-understanding/spec.ts';

afterEach(() => vi.restoreAllMocks());
const generator = new IntegerAddSubtractStrategiesGenerator();
const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema, spec};
const view = {viewId: viewSpec.viewId, generalLabels: viewSpec.generalLabels, schema: {}, spec: viewSpec};

describe('flexible strategy matching-capable canonical profiles', () => {
    it('keeps mathematical invariants and replaces redundant near-double inference with schema claims', () => {
        expect(spec.generalLabels).toEqual([Scope.TwoOperands, Scope.IntegerNumbers, Scope.Base10,
            Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero]);
        expect(spec.inferredLabels).toBeUndefined();
        expect(spec.generalLabels).not.toContain(Ability.ProcedureUnderstanding);
        expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    });

    it('resolves every refinement of all 38 original strategy bands through both paths', () => {
        const mass = new Map<string, number>();
        const evaluator = createLabelDependencyEvaluator();
        for (const {labels: profile, value, weight} of strategyChoices) {
            const labels = [...profile, ...viewSpec.generalLabels];
            const direct = extractConfig(schema, labels);
            const planned = resolveSchemaChoices(schema, labels, {profile});
            expect(planned.config).toEqual(direct.config);
            expect(direct.config.profile).toEqual(value);
            expect(new Set(planned.resolvedLabels)).toEqual(new Set(direct.resolvedLabels));
            expect(evaluator.evaluate([...spec.generalLabels, ...labels]).conflicts).toEqual([]);
            expect(generator.generate(direct.config)).not.toBeNull();
            const key = [value.strategy, value.range.min, value.range.max].join('/');
            mass.set(key, (mass.get(key) ?? 0) + weight);
        }
        expect(mass.size).toBe(38);
        for (const probability of mass.values()) expect(probability).toBeCloseTo(1);
    });

    it.each([Scope.NumbersSmaller5, Scope.NumbersSmaller10, Scope.NumbersSmaller20])(
        'supplies the existing bounded near-double width as a matching capability for %s', upper => {
            const labels = [Area.AdditionNearDoubles, Scope.SingleDigitSmallestOperand, upper, ...viewSpec.generalLabels];
            expect(planModelCompatibility({id: 'bounded-near-double', labels}, model, view).supported).toBe(true);
            const stub = generateWithLabels(generator, labels)!;
            expect(stub.labels.filter(label => label === Scope.SingleDigitSmallestOperand)).toHaveLength(1);
            expect(Math.min(stub.data.leftOperand, stub.data.rightOperand)).toBeLessThan(10);
        }
    );

    it('preserves the9+10 boundary and broad multi-digit near-double support', () => {
        vi.spyOn(rng, 'random').mockReturnValue(0.999999);
        const low = generateWithLabels(generator, [Area.AdditionNearDoubles, Scope.NumbersSmaller20])!;
        expect([low.data.leftOperand, low.data.rightOperand].sort((a, b) => a - b)).toEqual([9, 10]);
        expect(low.labels).toContain(Scope.SingleDigitSmallestOperand);
        const high = generateWithLabels(generator, [Area.AdditionNearDoubles, Scope.NumbersSmaller1000])!;
        expect(Math.min(high.data.leftOperand, high.data.rightOperand)).toBeGreaterThanOrEqual(10);
        expect(high.labels).toContain(Scope.MultipleDigitSmallestOperand);
        expect(high.labels).toContain(Scope.SingleDigitSmallestOperand);
        const falseWidth = [Area.AdditionNearDoubles, Scope.SingleDigitSmallestOperand, Scope.NumbersSmaller1000, ...viewSpec.generalLabels];
        expect(planModelCompatibility({id: 'false-near-width', labels: falseWidth}, model, view).supported).toBe(false);
        expect(() => extractConfig(schema, falseWidth)).toThrow();
    });

    it('keeps broad direct fallbacks feasible after either smaller-operand width is selected', () => {
        for (let seed = 0; seed < 20; seed++) {
            rng.setSeed(seed);
            const resolved = extractConfig(schema, [Area.AdditionNearDoubles]);
            const data = generator.generate(resolved.config).data;
            const single = resolved.config.profile!.range.max <= 20;
            expect(Math.min(data.leftOperand, data.rightOperand) < 10).toBe(single);
            expect(resolved.resolvedLabels.includes(Scope.MultipleDigitSmallestOperand)).toBe(!single);
            expect(resolved.resolvedLabels).toContain(Scope.SingleDigitSmallestOperand);
        }
    });

    it('preserves both compensation widths at their truthful ceilings and rejects the obsolete single/U1000 choice', () => {
        for (const area of [Area.AdditionCompensation, Area.SubtractionCompensation]) {
            for (const [width, upper] of [[Scope.SingleDigitLargestOperand, Scope.NumbersSmaller20],
                [Scope.MultipleDigitLargestOperand, Scope.NumbersSmaller1000]] as const) {
                const stub = generateWithLabels(generator, [area, width, upper])!;
                expect(stub.labels).toContain(width);
                expect(Math.max(stub.data.leftOperand, stub.data.rightOperand) < 10).toBe(width === Scope.SingleDigitLargestOperand);
            }
            expect(() => extractConfig(schema, [area, Scope.SingleDigitLargestOperand, Scope.NumbersSmaller1000])).toThrow();
        }
    });
});
