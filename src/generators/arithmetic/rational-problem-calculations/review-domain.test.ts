import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {isRationalResultReviewProblem} from '../../../types/problem-guards/rational-problem-calculation.ts';
import {binaryFrames, metricContexts} from '../rational-calculation-domain.ts';
import {RationalProblemCalculationsGenerator} from './generator.ts';
import {buildAdditionWithZeroReference, proposals} from './review-domain.ts';
import {RationalProblemCalculationsGeneratorSchema as schema, reviewLabels} from './spec.ts';

describe('rational addition at a zero reference', () => {
    it('checks every combination of original inputs, setting and proposal', () => {
        const signs = new Set<number>();
        for (const frame of binaryFrames.addition) {
            for (const context of metricContexts) {
                for (const proposal of proposals) {
                    const data = buildAdditionWithZeroReference(frame, context, proposal);
                    expect(isRationalResultReviewProblem(data)).toBe(true);
                    const {resultReview: review, calculation} = data;
                    expect(review!.reference).toEqual({numerator: 0, denominator: 1});
                    expect(review!.requiredRelation).toBe('at-or-below');
                    expect(review!.comparison).toBe(Math.sign(calculation.finalValue.numerator));
                    expect(review!.correctProposal).toBe(proposal === 'matches');
                    if (proposal === 'opposite-sign') {
                        expect(review!.proposed).toEqual({...calculation.finalValue, numerator: -calculation.finalValue.numerator});
                    }
                    for (const {numerator, denominator} of [review!.proposed, review!.distance, ...review!.magnitudes]) {
                        expect(Math.abs(numerator)).toBeLessThanOrEqual(5 * denominator);
                    }
                    signs.add(review!.comparison);
                }
            }
        }
        expect(signs).toEqual(new Set([-1, 1]));
    });

    it('binds the reference profile without replacing the existing requested addition profile', () => {
        const original = [Area.Addition, Scope.RationalNumbers, Scope.NumbersWithNegatives];
        const resolved = normalizeSchemaChoices(schema, original, 'generator');
        expect(resolved[0]?.alternatives.map(choice => choice.labels)).toEqual([
            expect.arrayContaining([Scope.NumbersWithoutZero])
        ]);
        const reviewed = resolveSchemaChoices(schema, [Area.ArithmeticEvaluation, Scope.RationalNumbers], {profile: reviewLabels});
        expect(reviewed.config.profile).toBe('addition-with-zero-reference');
        expect(reviewed.resolvedLabels).toContain(Scope.NumbersWithZero);
        const generator = new RationalProblemCalculationsGenerator();
        setSeed(12);
        const first = generator.generate(reviewed.config);
        setSeed(12);
        expect(generator.generate(reviewed.config)).toEqual(first);
        expect(generator.generate({profile: 'addition'}).data).not.toHaveProperty('resultReview');
    });

    it('rejects altered proposal, reference and worked evidence', () => {
        const data = buildAdditionWithZeroReference(binaryFrames.addition[0], 'elevation', 'matches');
        const {resultReview} = data;
        const invalidChanges = [
            {correctProposal: false}, {comparison: 1}, {reference: {numerator: 1, denominator: 1}},
            {distance: {numerator: 1, denominator: 1}}, {magnitudes: []},
            {proposed: {numerator: 1, denominator: 1}}, {requiredRelation: 'above'}
        ];
        for (const changed of invalidChanges) {
            expect(isRationalResultReviewProblem({...data, resultReview: {...resultReview, ...changed}})).toBe(false);
        }
    });
});
