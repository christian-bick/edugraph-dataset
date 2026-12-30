import {describe, expect, it} from 'vitest';
import {Area, Scope} from 'edugraph-ts/generated';
import {assessLabelDependencyCoverage} from './label-dependency-coverage.ts';
import {createLabelDependencyEvaluator} from './label-dependencies.ts';
import {finalizeAnnotationLabels} from './final-annotations.ts';

const evaluator = createLabelDependencyEvaluator();
const numeric = [Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.Base10, Scope.ArabicNumerals];
const pair = [...numeric, Scope.IntegerNumbers, Scope.TwoOperands, Scope.SingleDigitSmallestOperand, Scope.TwoDigitLargestOperand];
const roles = [Scope.IntegerDividend, Scope.IntegerDivisor, Scope.TwoDigitDividend, Scope.SingleDigitDivisor];
const review = (labels: string[], generatorId = 'arithmetic-ops-pairs', viewId = 'operations-boxes',
    kind: 'sample' | 'selection' = 'sample') =>
    assessLabelDependencyCoverage({generatorId, viewId, labels: finalizeAnnotationLabels(labels), kind});

describe('evidence for role-specific supervision', () => {
    it.each([Area.Addition, Area.Subtraction, Area.Multiplication])('rejects any division claims on a direct %s', operation => {
        const clean = review([operation, ...pair]);
        expect(clean.failures).toEqual([]);
        expect(clean.activeLensIds).toEqual(expect.arrayContaining(['divisorDigits', 'dividendDigits', 'dividendType', 'divisorType']));
        for (const role of roles) expect(review([operation, ...pair, role]).failures).toContainEqual(
            expect.objectContaining({code: 'contradiction', ruleId: 'LD-NO-DIVISION-01'}));
    });

    it('checks individual and joint omissions independently from the remaining width labels', () => {
        const labels = [...pair, Area.Division, ...roles];
        expect(review(labels).failures).toEqual([]);
        for (const remove of [...roles, Scope.TwoDigitLargestOperand, Scope.SingleDigitSmallestOperand, Scope.ArabicNumerals]) {
            expect(review(labels.filter(label => label !== remove)).failures).toHaveLength(1);
        }
        expect(review([...pair, Area.Division]).failures.map(f => f.facet).sort()).toEqual(
            ['dividendDigits', 'dividendType', 'divisorDigits', 'divisorType']);
        expect(review([Area.Division, ...pair], undefined, undefined, 'selection').failures).toEqual([]);
    });

    it('rejects contradictory individual claims without imposing single widths on two divisions', () => {
        for (const extra of [Scope.ThreeOperands, Scope.DecimalDivisor, Scope.SingleDigitDividend]) {
            expect(review([Area.Division, ...pair, ...roles, extra]).failures).toContainEqual(
                expect.objectContaining({code: 'contradiction'}));
        }
        const story = (labels: string[]) => review([Area.Division, ...pair.filter(label => label !== Scope.TwoOperands),
            Scope.ThreeOperands, ...labels], 'arithmetic-word-problems-two-step', 'operations-word-problem-within-100');
        expect(story([...roles, Scope.SingleDigitDividend]).failures).toEqual([]);
        expect(story([]).failures).toHaveLength(4);
    });

    it('establishes division from role-independent evidence in a mixed or specialized task', () => {
        const fraction = review([Area.Division, ...numeric, Scope.ProperFractions, Scope.TwoOperands],
            'fraction-division-relations', 'fractions-general-division-execution');
        expect(fraction.failures.map(f => f.facet).sort()).toEqual(['dividendType', 'divisorType']);
        for (const area of [Area.QuotativeDivision, Area.PartitiveDivision]) {
            expect(review([area, ...pair], 'equal-groups-collection', 'operations-equal-groups').failures).toHaveLength(4);
        }
        for (const area of [Area.DivisionKnownFactDerivation, Area.MultiplicationKnownFactDerivation]) {
            const result = review([area, ...pair], 'arithmetic-known-fact-derivation', 'operations-known-fact-inversion');
            if (area === Area.DivisionKnownFactDerivation) expect(result.failures).toHaveLength(4);
            else expect(result.activeLensIds).toContain('divisorDigits');
        }
        const triple = review([Area.Addition, ...pair.filter(l => l !== Scope.TwoOperands), Scope.ThreeOperands],
            'arithmetic-ops-triples', 'operations-vertical');
        expect(triple.failures).toEqual([]);
        expect(triple.activeLensIds).toContain('divisorDigits');
    });

    it('handles partial quotients with no literal Division and protects a known role across symbolic exemptions', () => {
        const partial = [Area.DivisionPartialQuotients, Area.Multiplication, Area.Subtraction, ...pair];
        expect(review(partial).failures).toHaveLength(4);
        expect(review([...partial, ...roles]).failures).toEqual([]);
        const unknown = [Area.Division, Area.AlgebraicExpression, Scope.IntegerNumbers, Scope.TwoOperands, Scope.IntegerDivisor];
        expect(review(unknown, 'symbolic').failures.map(f => f.facet)).toEqual(['divisorDigits']);
        expect(review([...unknown, Scope.TwoDigitDivisor], 'symbolic').failures).toEqual([]);
    });

    it('requires only the integer role width on a mixed same-unit measurement division', () => {
        const measure = (extra: string[]) => review([Area.Division, ...numeric, Scope.DecimalNumbers, Scope.TwoOperands,
            Scope.DecimalDividend, Scope.IntegerDivisor, ...extra], 'measurement-word-problems', 'measurement-word-problem-same-unit');
        expect(measure([]).failures.map(f => f.facet)).toEqual(['divisorDigits']);
        const result = measure([Scope.SingleDigitDivisor]);
        expect(result.failures).toEqual([]);
        expect(result.activeLensIds).not.toContain('dividendDigits');
        const fraction = review([Area.Division, ...numeric, Scope.UnitFractions, Scope.IntegerNumbers,
            Scope.TwoOperands, Scope.FractionDividend, Scope.IntegerDivisor, Scope.SingleDigitDivisor],
        'measurement-word-problems', 'measurement-word-problem-same-unit');
        expect(fraction.failures).toEqual([]);
        expect(fraction.activeLensIds).not.toContain('dividendDigits');
    });

    it('keeps new views and mixed Area contexts unresolved and rejects parents as concrete answers', () => {
        expect(review([Area.Addition, ...pair], undefined, 'new').activeLensIds).not.toContain('divisorType');
        expect(review([Area.Addition, Area.EquationSolving, ...pair]).activeLensIds).not.toContain('divisorType');
        expect(review([Area.Addition, ...pair.filter(l => l !== Scope.NumbersWithoutZero), Scope.NumericZero])
            .failures.map(f => f.facet)).toContain('zero');
    });
});

describe('frame evidence', () => {
    it.each([Area.FractionReferenceComparison, Area.FractionCommonNumeratorComparison,
        Area.FractionCommonDenominatorComparison, Area.SpatialPosition, Area.UnitConversion, Area.UnitScaleRelation,
        Area.PercentageRateApplication, Area.PercentageRateDetermination, Scope.Numberline, Scope.CartesianCoordinateSystem])(
        'requires a concrete frame for %s without preselecting one', trigger => {
            const status = (...extra: string[]) => evaluator.evaluate([Area.Addition, trigger, ...extra])
                .assessments.find(a => a.ruleId === 'LD-FRAME-01')?.status;
            expect(status()).toBe('missing');
            expect(status(Scope.ReferenceFrameComplexity)).toBe('missing');
            expect(status(Scope.SingleFrameOfReference)).toBe('satisfied');
            expect(status(Scope.MultipleFramesOfReference)).toBe('satisfied');
        });

    it.each([
        ['fraction-arithmetic', 'fractions-word-problem', Area.Multiplication],
        ['fraction-arithmetic', 'fractions-operation-model', Area.Addition],
        ['fraction-equivalence', 'fractions-equivalence-model', Area.FractionEquivalence],
        ['decimal-notation', 'numbers-decimal-measurement', Area.DecimalEquivalence],
        ['rational-property-relations', 'rational-multistep-strategy-story', Area.ArithmeticEvaluation]
    ])('activates an empty lens on %s/%s', (generator, view, area) => {
        const assess = (...extra: string[]) => review([area, ...numeric, Scope.ProperFractions, Scope.TwoOperands, ...extra], generator, view);
        expect(assess().failures).toEqual([]);
        expect(assess().activeLensIds).toContain('referenceFrames');
        for (const frame of [Scope.SingleFrameOfReference, Scope.MultipleFramesOfReference]) {
            expect(assess(frame).failures).toContainEqual(expect.objectContaining({facet: 'referenceFrames', code: 'contradiction'}));
        }
    });
    it('distinguishes authored same-whole tasks from pure comparisons and qualitative spatial tasks', () => {
        const labels = [Area.Addition, ...numeric, Scope.ProperFractions, Scope.TwoOperands];
        expect(review(labels, 'fraction-arithmetic', 'fractions-word-problem').failures.map(f => f.facet)).toEqual(['referenceFrames']);
        const compare = review([Area.FractionCommonNumeratorComparison, ...numeric, Scope.ProperFractions, Scope.SingleFrameOfReference],
            'fraction-comparison', 'fractions-compare-models');
        expect(compare.failures).toEqual([]);
        expect(compare.activeLensIds).toContain('operandCount');
        const shape = review([Area.SpatialPosition, Scope.SingleFrameOfReference], 'shape-position', 'shape-position');
        expect(shape.failures).toEqual([]);
        expect(shape.activeLensIds).toContain('range');
    });
});
