import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {extractConfig, generateWithLabels} from '../../../lib/utils.ts';
import {ArithmeticEquationJudgmentGenerator} from './generator.ts';
import {ArithmeticEquationJudgmentGeneratorSchema, spec} from './spec.ts';
import {getRandomState, setSeed} from '../../../lib/random.ts';
import {resolveEquationClaim} from '../../../visuals/views/operations/operations-equation-judgment/helpers.ts';
import {spec as viewSpec} from '../../../visuals/views/operations/operations-equation-judgment/spec.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {judgmentQuantities} from './domain.ts';

describe('ArithmeticEquationJudgmentGenerator spec integration', () => {
    const generator = new ArithmeticEquationJudgmentGenerator();

    it('resolves every correlated range and operand-width choice identically through direct and planned paths', () => {
        for (const labels of ArithmeticEquationJudgmentGeneratorSchema.profile[2]) {
            const direct = extractConfig(generator.schema, [...labels]);
            const planned = resolveSchemaChoices(generator.schema, labels, {profile: labels});
            expect(planned.config).toEqual(direct.config);
            expect(new Set(planned.resolvedLabels)).toEqual(new Set(direct.resolvedLabels));
            const draw = generator.generate(direct.config);
            expect(hasCanonicalRangeWitness(judgmentQuantities(draw.data), direct.config.profile!.range)).toBe(true);
            expect(String(Math.max(draw.data.num1, draw.data.num2)).length).toBe(direct.config.profile!.largestOperandDigits);
        }
    });

    it('honors explicit width requests and rejects an impossible two-digit upper-five profile', () => {
        for (const width of [Scope.SingleDigitLargestOperand, Scope.TwoDigitLargestOperand]) {
            const labels = [Area.Addition, Scope.NumbersSmaller20, width];
            const resolved = extractConfig(generator.schema, labels);
            expect(resolved.resolvedLabels).toContain(width);
            expect(resolved.config.profile!.largestOperandDigits).toBe(width === Scope.SingleDigitLargestOperand ? 1 : 2);
        }
        expect(() => extractConfig(generator.schema, [Area.Addition, Scope.NumbersSmaller5, Scope.TwoDigitLargestOperand])).toThrow();
    });

    it('resolves both supported operations and range labels', () => {
        for (const operation of [Area.Addition, Area.Subtraction] as const) {
            const stub = generateWithLabels(generator, [
                operation,
                Ability.CorrectnessEvaluation,
                Scope.NumbersWithoutNegatives,
                Scope.NumbersSmaller20
            ]);
            expect(stub).not.toBeNull();
            expect(stub!.data.operation).toBe(operation === Area.Addition ? 'addition' : 'subtraction');
            expect(stub!.labels).toEqual(expect.arrayContaining([operation, Scope.NumbersSmaller20]));
        }
    });

    it('proves every supported positive addition and either judgment have no zero', () => {
        // The original source domain ends at 20; every canonical sub-band is a subset.
        for (let num1 = 1; num1 < 20; num1++) {
            for (let num2 = 1; num1 + num2 <= 20; num2++) {
                const data = {num1, num2, answer: num1 + num2, operation: 'addition' as const};
                for (const seed of [0, 1]) {
                    expect(resolveEquationClaim({...data, claimedAnswer: data.answer - seed}).claimedAnswer).toBeGreaterThan(0);
                }
            }
        }
        const positive = generateWithLabels(generator, [Area.Addition, Scope.NumbersWithoutZero, Scope.NumbersSmaller20]);
        expect(positive!.labels).toContain(Scope.NumbersWithoutZero);
        for (const labels of [[Area.Subtraction, Scope.NumbersWithZero], [Area.Addition, Scope.NumbersWithZero]]) {
            const stub = generateWithLabels(generator, [...labels, Scope.NumbersSmaller20]);
            expect(stub!.labels).not.toContain(Scope.NumbersWithoutZero);
        }
    });

    it('keeps direct configuration and mathematical sampling independent of whether the spec is supplied', () => {
        for (const operation of [Area.Addition, Area.Subtraction]) {
            for (const zero of [[], [Scope.NumbersWithZero], [Scope.NumbersWithoutZero]]) {
                for (const seed of [0, 1, 42]) {
                    const draws = [{...spec, inferredLabels: undefined}, spec].map(owner => {
                        setSeed(seed);
                        const resolved = extractConfig(generator.schema,
                            [operation, Scope.NumbersSmaller20, ...zero], {spec: owner, owner: 'generator'});
                        const stub = generator.generate(resolved.config);
                        return {config: resolved.config, stub, randomState: getRandomState()};
                    });
                    expect(draws[1]).toEqual(draws[0]);
                }
            }
        }
    });

    it('annotates and replays a planned canonical addition equality', () => {
        const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels,
            schema: ArithmeticEquationJudgmentGeneratorSchema, spec};
        const consumer = {viewId: viewSpec.viewId, generalLabels: viewSpec.generalLabels, schema: {}, spec: viewSpec};
        const labels = [Area.Addition, Scope.NumbersWithoutZero, Scope.NumbersSmaller20, ...viewSpec.generalLabels];
        const result = planModelCompatibility({id: 'positive-addition-judgment', labels}, model, consumer);
        expect(result.supported).toBe(true);
        if (!result.supported) throw new Error('Expected the original addition target to remain admitted.');
        const input = {generator, generatorSpec: spec, viewSpec, viewSchema: {}, plan: result.plan,
            sampleKey: 'positive-addition-judgment#arithmetic-equation-judgment#operations-equation-judgment#train#question#inst:0',
            attempt: 1, seed: 42};
        const draw = generatePlannedDraw(input);
        const state = getRandomState();
        expect(draw.labels).toContain(Scope.NumbersWithoutZero);
        expect(generatePlannedDraw({...input, replay: draw.replay})).toEqual(draw);
        expect(getRandomState()).toBe(state);
    });
});
