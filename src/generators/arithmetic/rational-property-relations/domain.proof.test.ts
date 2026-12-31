import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {isRationalPropertyRelationProblem} from '../../../types/problem-guards/rational-property-relation.ts';
import type {ExactNumericCalculation, ExactNumericalExpressionNode as Node, RationalPropertyTransformation} from '../../../types/problems.ts';
import {buildPropertyRelation, propertyFrames} from './domain.ts';
import {propertyProfiles, type PropertyStrategyProfile} from './spec.ts';

const reasons: Record<PropertyStrategyProfile['law'], readonly RationalPropertyTransformation[]> = {
    'commute-addends': ['commutative'], 'commute-factors': ['commutative'],
    'associate-addends': ['associative'], 'associate-factors': ['associative'],
    'commute-after-subtraction': ['add-opposite', 'commutative'],
    'associate-after-subtraction': ['add-opposite', 'associative'],
    'replace-division': ['multiply-reciprocal'], 'distribute-product': ['distributive'],
    'distribute-quotient': ['multiply-reciprocal', 'distributive']
};

const literals = (node: Node): Extract<Node, {kind: 'number'}>[] => {
    if (node.kind === 'number') return [node];
    if (node.kind === 'binary') return [...literals(node.left), ...literals(node.right)];
    if (node.kind === 'group') return literals(node.expression);
    throw new Error('Properties here use literal, grouped binary arithmetic.');
};

const firstBinaryReduction = (calculation: ExactNumericCalculation) => {
    const evidence = calculation.reductions.find(step => step.evidence.kind === 'binary')?.evidence;
    if (evidence?.kind !== 'binary') throw new Error('The principal strategy has a binary operation.');
    return evidence;
};

it('proves every possible frame and selected numeric label against complete exact evidence', () => {
    let candidates = 0;
    for (const [bundle, profile] of propertyProfiles) {
        const range = createCanonicalNumericRange(profile.form === 'integer' ? 100 : 5);
        const hasZero = bundle.some(label => label === Scope.NumbersWithZero);
        for (const frame of propertyFrames(profile)) {
            candidates++;
            const data = buildPropertyRelation(profile, frame);
            expect(isRationalPropertyRelationProblem(data), `${profile.law}/${profile.form}/${profile.signed}`).toBe(true);
            expect(data.rewrites.map(step => step.reason)).toEqual(reasons[profile.law]);
            const originals = literals(data.original.expression);
            const calculations = [data.original, ...data.rewrites.map(step => step.calculation)];
            const quantities = calculations.flatMap(calculation => calculation.nodeValues.map(entry => entry.value));
            expect(hasCanonicalRangeWitness(originals.map(({value}) => value.numerator / value.denominator), range)).toBe(true);
            expect(originals.length).toBe(profile.law === 'replace-division' ? 2 : 3);
            expect(originals.some(({value}) => value.numerator < 0)).toBe(profile.signed);
            if (data.inverse) {
                quantities.push(data.inverse.operand, data.inverse.value,
                    {numerator: data.inverse.operation === 'addition' ? 0 : 1, denominator: 1});
                expect(originals.some(({value}) => value.numerator === data.inverse!.operand.numerator
                    && value.denominator === data.inverse!.operand.denominator)).toBe(true);
                expect(literals(data.rewrites[0].calculation.expression).some(({value}) =>
                    value.numerator === data.inverse!.value.numerator && value.denominator === data.inverse!.value.denominator)).toBe(true);
            }
            expect(!!data.continuation).toBe(profile.form !== 'rational');
            if (data.continuation) {
                expect(data.continuation.adjustment.value.numerator).toBeGreaterThan(0);
                quantities.push(data.continuation.adjustment.value, data.continuation.result);
                expect(originals.every(({notation}) => notation.kind === profile.form)).toBe(true);
                expect(data.continuation.adjustment.notation.kind).toBe(profile.form);
            }
            expect(quantities.some(value => value.numerator < 0)).toBe(profile.signed);
            expect(quantities.some(value => value.numerator === 0)).toBe(hasZero);
            expect(hasCanonicalRangeWitness(quantities.map(value => value.numerator / value.denominator), range)).toBe(true);
            if (profile.divisor) {
                expect(bundle).toContain(Scope.FractionDividend);
                expect(bundle).toContain(originals.at(-1)!.notation.kind === 'decimal' ? Scope.DecimalDivisor : Scope.FractionDivisor);
            }
            if (profile.form === 'integer') {
                expect(bundle).toContain(Scope.SingleDigitSmallestOperand);
                expect(Math.min(...originals.map(({value}) => Math.abs(value.numerator)))).toBeLessThan(10);
                expect(quantities.every(value => value.denominator === 1)).toBe(true);
                expect(String(Math.max(...originals.map(({value}) => Math.abs(value.numerator)))).length).toBe(2);
            }
            if (profile.form === 'fraction') {
                expect(quantities.every(value => Math.abs(value.numerator) < value.denominator)).toBe(true);
            }
            if (profile.form === 'decimal') {
                expect(quantities.every(value => 10000 % value.denominator === 0)).toBe(true);
            }

            const convenient = data.rewrites.at(-1)!;
            const before = data.rewrites.length > 1 ? data.rewrites[0].calculation : data.original;
            if (convenient.reason === 'associative' || convenient.reason === 'commutative') {
                const firstBefore = firstBinaryReduction(before);
                const firstAfter = firstBinaryReduction(convenient.calculation);
                const beforeOrder = literals(before.expression).map(item => item.value);
                const afterOrder = literals(convenient.calculation.expression).map(item => item.value);
                expect(firstAfter.operands).not.toEqual(firstBefore.operands);
                expect(firstAfter.operation).toBe(firstBefore.operation);
                expect(afterOrder).toEqual(convenient.reason === 'associative' ? beforeOrder
                    : [beforeOrder[0], beforeOrder[2], beforeOrder[1]]);
                expect(Math.abs(firstAfter.result.numerator) < Math.abs(firstBefore.result.numerator)
                    || firstAfter.result.denominator < firstBefore.result.denominator
                    || firstAfter.result.numerator % 10 === 0).toBe(true);
            }
            if (convenient.reason === 'distributive') {
                const expression = convenient.calculation.expression;
                expect(expression).toMatchObject({kind: 'binary', operation: 'addition',
                    left: {kind: 'binary', operation: 'multiplication'}, right: {kind: 'binary', operation: 'multiplication'}});
                const [factor, , repeated] = literals(expression);
                expect(factor!.value).toEqual(repeated!.value);
            }
        }
    }
    expect(candidates).toBe(117);
});
