import type {AlgebraicInequalityProblem, AlgebraicScalar, ExactNumericLiteral, ExactStrictInequality, StatementAmbientDomain,
    StatementCandidate} from '../../../types/problems.ts';
import {makeCoordinateNotation} from '../../coordinate/coordinate-helpers.ts';
import {orderedContextMetadata} from '../../number/ordered-context-helpers.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {makeSignedRationalAxis} from '../../number/signed-rational-axis-helpers.ts';
import {addAffineScalars, multiplyAffineScalars} from '../algebra-affine-helpers.ts';
import {buildAlgebraicInequalityProblem} from '../algebra-statement-helpers.ts';

type Evidence = NonNullable<AlgebraicInequalityProblem['twoStep']>;
type Frame = Readonly<{story: Evidence['story']['kind']; coefficient: AlgebraicScalar; offset: AlgebraicScalar; boundaryTick: number}>;
type Direction = ExactStrictInequality['operator'];

const fraction = (numerator: number, denominator = 1): AlgebraicScalar => makeSignedRational(numerator, denominator);
const magnitudes = (numerators: readonly number[], denominator = 1): AlgebraicScalar[] =>
    numerators.map(numerator => fraction(numerator, denominator));

function frames(story: Frame['story'], coefficients: readonly AlgebraicScalar[], offsets: readonly AlgebraicScalar[],
    ticks: readonly number[]): Frame[] {
    return coefficients.flatMap(coefficient => offsets.flatMap(offset => ticks.map(boundaryTick => ({story, coefficient, offset, boundaryTick}))));
}

export const inequalityFrames = [
    ...frames('relative-elevation', magnitudes([-6, -5, 5, 6, 8], 4), magnitudes([-3, -2, 5, 8], 4), [-4, -3, -1, 0, 1, 3, 4]),
    ...frames('voucher-balance', magnitudes([-4, -2, 2, 4]), magnitudes([19, 22, 25]), [2, 3, 4, 5, 6])
];

const variable = {symbolId: 'x', symbol: 'x'} as const;
const atom = {id: 'variable-x', kind: 'variable', symbolId: variable.symbolId} as const;
const literal = (id: string, value: AlgebraicScalar): ExactNumericLiteral => ({id, kind: 'number', value,
    notation: makeCoordinateNotation(value, value.denominator === 1 ? 'integer' : 'fraction')});

export function buildTwoStepInequalityProblem(direction: Direction, frame: Frame): AlgebraicInequalityProblem {
    const {story, coefficient: scale, offset: addend, boundaryTick} = frame;
    const balance = story === 'voucher-balance';
    const coefficient = literal('coefficient', scale);
    const offset = literal('offset', addend);
    const boundary = literal('solved-threshold', fraction(boundaryTick, 2));
    const difference = literal('threshold-minus-offset', multiplyAffineScalars(scale, boundary.value));
    const threshold = literal('original-threshold', addAffineScalars(difference.value, addend));
    const term = {id: 'scaled-variable', kind: 'binary', operation: 'multiplication', left: coefficient, right: atom} as const;
    const original: ExactStrictInequality = {operator: direction,
        left: {id: 'affine-expression', kind: 'binary', operation: 'addition', left: term, right: offset}, right: threshold};
    const afterOffset: ExactStrictInequality = {operator: direction, left: term, right: difference};
    const reversesOperator = scale.numerator < 0;
    const solved: Direction = reversesOperator ? (direction === 'less' ? 'greater' : 'less') : direction;
    const ambientDomain: StatementAmbientDomain = balance ? {kind: 'finite', values: [fraction(0), fraction(1), fraction(2), fraction(3), fraction(4)]}
        : {kind: 'numeric', values: {kind: 'rational', lower: null, upper: null, excludedValues: []}};
    const axis = makeSignedRationalAxis(fraction(1, 2), balance ? 0 : -5, balance ? 8 : 5);
    const values = ambientDomain.kind === 'finite' ? ambientDomain.values
        : [fraction(boundaryTick - 1, 2), boundary.value, fraction(boundaryTick + 1, 2)] as const;
    const candidates = values.map((value, index): StatementCandidate => ({id: `candidate-${index}`, value,
        notation: literal('candidate', value).notation}));
    const candidateUniverse: readonly [StatementCandidate, ...StatementCandidate[]] = [candidates[0]!, ...candidates.slice(1)];
    const given = candidateUniverse[0];
    const data = buildAlgebraicInequalityProblem({variable, ambientDomain, axis,
        statement: {operator: solved, left: atom, right: boundary},
        candidateUniverse, assignment: {symbolId: variable.symbolId, value: given.value, notation: given.notation},
        context: {kind: 'strict-threshold', context: orderedContextMetadata(balance ? 'balance' : 'elevation'),
            quantityId: balance ? 'voucher-face-value' : 'true-elevation',
            threshold: {quantityId: 'solved-threshold', value: boundary.value, notation: boundary.notation},
            relationship: solved === 'less' ? 'strictly-below-threshold' : 'strictly-above-threshold'}});
    return {...data, twoStep: {original, afterOffset, coefficient, offset, threshold, reversesOperator, story: {kind: story}}};
}
