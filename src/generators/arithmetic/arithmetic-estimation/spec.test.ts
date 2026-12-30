import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {resolveEstimationClaim} from '../../../visuals/views/operations/operations-answer-reasonableness/helpers.ts';
import {OperationsAnswerReasonablenessViewSchema, spec as viewSpec} from '../../../visuals/views/operations/operations-answer-reasonableness/spec.ts';
import {ArithmeticEstimationGenerator} from './generator.ts';
import {ArithmeticEstimationGeneratorSchema, spec} from './spec.ts';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {canonicalRangeProfiles, resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {estimationQuantities} from './canonical-domain.ts';
import {hasEstimationRangeSupport} from './profile-support.ts';

const equationTargets = [Area.Addition, Area.Subtraction].map(operation => ({
    id: `small-number-${operation.split('/').at(-1)}`,
    labels: [operation, Scope.ArabicNumerals, Scope.Base10, Scope.NumbersWithoutNegatives,
        Scope.NumbersSmaller20, Ability.PlausibilityEvaluation]
}));

describe('ArithmeticEstimationGenerator spec integration', () => {
    const generator = new ArithmeticEstimationGenerator();

    it('advertises exactly the bands with an estimation witness', () => {
        const feasible = canonicalRangeProfiles.filter(({range}) => hasEstimationRangeSupport(range));
        expect(ArithmeticEstimationGeneratorSchema.range[2]).toEqual(feasible.map(({labels}) => labels));
    });

    it('binds original dividend and divisor widths before computing rounded proposals', () => {
        for (const [upper, dividend, divisor] of [
            [Scope.NumbersSmaller10, Scope.TwoDigitDividend, Scope.SingleDigitDivisor],
            [Scope.NumbersSmaller100, Scope.TwoDigitDividend, Scope.TwoDigitDivisor],
            [Scope.NumbersSmaller1000, Scope.ThreeDigitDividend, Scope.TwoDigitDivisor]
        ]) {
            const result = generateWithLabels(generator, [Area.Division, upper])!;
            expect(result.labels).toEqual(expect.arrayContaining([Scope.IntegerDividend, Scope.IntegerDivisor, dividend, divisor]));
            expect(result.data.num1 >= 100).toBe(dividend === Scope.ThreeDigitDividend);
            expect(result.data.num2 >= 10).toBe(divisor === Scope.TwoDigitDivisor);
        }
    });

    it('declares formal integer rounding as invariant mathematics', () => {
        expect(spec.generalLabels).toEqual(expect.arrayContaining([
            Area.IntegerRounding,
            Scope.IntegerNumbers,
            Scope.NumbersWithoutNegatives
        ]));
        expect(spec.generalLabels).not.toContain(Area.Estimation);
    });

    it.each([Area.Addition, Area.Subtraction, Area.Multiplication, Area.Division])('resolves reviewed operation %s within1000', operation => {
        const stub = generateWithLabels(generator, [operation, Scope.NumbersSmaller1000]);
        expect(stub).not.toBeNull();
        expect(stub!.labels).toEqual(expect.arrayContaining([operation, Scope.NumbersSmaller1000]));
    });

    it.each(equationTargets)('generates small-number fixture $id through its authoritative plan', target => {
        const planned = planModelCompatibility(target,
            {...spec, spec, schema: ArithmeticEstimationGeneratorSchema},
            {...viewSpec, spec: viewSpec, schema: OperationsAnswerReasonablenessViewSchema});
        if (!planned.supported) throw new Error(`Target ${target.id} was rejected: ${planned.reason}`);
        for (let seed = 0; seed < 50; seed++) {
            const draw = generatePlannedDraw({
                generator, viewSchema: OperationsAnswerReasonablenessViewSchema, plan: planned.plan,
                sampleKey: `${target.id}#${spec.generatorId}#${viewSpec.viewId}#train#question#inst:0`,
                attempt: 1, seed
            });
            expect(draw.stub).not.toBeNull();
            expect(draw.stub!.labels).toContain(Scope.NumbersSmaller20);
            const data = draw.stub!.data;
            expect(hasCanonicalRangeWitness(estimationQuantities(data), resolveCanonicalRangeFromLabels(draw.labels)!)).toBe(true);
            const claim = resolveEstimationClaim(data);
            expect(claim.isReasonable).toBe(claim.roundedProposedAnswer === claim.roundedEstimatedAnswer);
            expect([claim.proposedAnswer, claim.roundedProposedAnswer, claim.roundedEstimatedAnswer]
                .every(value => value >= 0 && value <= 20)).toBe(true);
        }
    });
});
