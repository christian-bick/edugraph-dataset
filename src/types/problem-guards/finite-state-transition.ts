import type {FiniteStateTransitionModel, FiniteStateTransitionProblem, InvariantDistributionInterpretation,
    LimitingMatrixInterpretation, MatrixPowerPrediction} from '../finite-state-transition.ts';
import type {AlgebraicScalar} from '../problems.ts';
import type {ExactMatrix} from '../square-matrix-problems.ts';
import {affineScalar} from './algebra-affine.ts';
import {integerMatrixAsExact} from './matrix-linear-system.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {multiplyExactMatrices, sameExactMatrix} from './square-matrix.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const ratio = (numerator: number, denominator = 1): AlgebraicScalar => affineScalar(BigInt(numerator), BigInt(denominator));
const quarterMatrix = (entries: readonly (readonly number[])[]): ExactMatrix => entries.map(row => row.map(n => ratio(n, 4)));

function isQuarterWeight(value: unknown): value is number {
    return isSafeInteger(value) && value >= 1 && value <= 3;
}

function isModel(value: unknown): value is FiniteStateTransitionModel {
    if (!isRecord(value)) return false;
    switch (value.family) {
        case 'communicating': return isSafeInteger(value.resolution) && value.resolution >= 4 && value.resolution <= 8 &&
            isSafeInteger(value.outward) && value.outward > 0 && value.outward < value.resolution &&
            isSafeInteger(value.inward) && value.inward > 0 && value.inward < value.resolution;
        case 'absorbing': return isQuarterWeight(value.toFirst) && isQuarterWeight(value.toLast) &&
            value.toFirst + value.toLast < 4;
        case 'swap': return true;
        default: return false;
    }
}

export function transitionMatrix(model: FiniteStateTransitionModel): ExactMatrix {
    switch (model.family) {
        case 'communicating': {
            const {resolution, outward, inward} = model;
            return [[ratio(resolution - outward, resolution), ratio(outward, resolution)],
                [ratio(inward, resolution), ratio(resolution - inward, resolution)]];
        }
        case 'absorbing': return quarterMatrix([[4, 0, 0], [model.toFirst, 4 - model.toFirst - model.toLast, model.toLast], [0, 0, 4]]);
        case 'swap': return integerMatrixAsExact([[0, 1], [1, 0]]);
    }
}

function stationaryShares(outward: number, inward: number): readonly AlgebraicScalar[] {
    return [ratio(inward, outward + inward), ratio(outward, outward + inward)];
}

export function predictMatrixPower(model: FiniteStateTransitionModel, initial: MatrixPowerPrediction['initial'],
    steps: number, focus: number): MatrixPowerPrediction {
    const transition = transitionMatrix(model);
    const powers: ExactMatrix[] = [transition];
    for (let exponent = 2; exponent <= steps; exponent++) {
        powers.push(multiplyExactMatrices(powers[exponent - 2]!, transition));
    }
    const distribution = multiplyExactMatrices([initial], powers[steps - 1]!)[0]!;
    return {kind: 'matrix-power-prediction', model, transition, initial, steps, powers, distribution, focus};
}

export function limitingMatrix(model: Exclude<FiniteStateTransitionModel, {family: 'swap'}>,
    focus: LimitingMatrixInterpretation['focus']): LimitingMatrixInterpretation {
    const transition = transitionMatrix(model);
    let limit: ExactMatrix;
    if (model.family === 'communicating') {
        const stationary = stationaryShares(model.outward, model.inward);
        limit = [stationary, stationary];
    } else {
        const moving = model.toFirst + model.toLast;
        limit = [[ratio(1), ratio(0), ratio(0)], [ratio(model.toFirst, moving), ratio(0), ratio(model.toLast, moving)],
            [ratio(0), ratio(0), ratio(1)]];
    }
    return {kind: 'limiting-matrix-interpretation', model, transition, limit, focus};
}

export function invariantDistribution(model: Exclude<FiniteStateTransitionModel, {family: 'absorbing'}>):
    InvariantDistributionInterpretation {
    const transition = transitionMatrix(model);
    const stationary = model.family === 'swap' ? [ratio(1, 2), ratio(1, 2)] : stationaryShares(model.outward, model.inward);
    return {kind: 'invariant-distribution-interpretation', model, transition, stationary,
        evenPower: multiplyExactMatrices(transition, transition)};
}

const isIndex = (index: unknown, size: number): index is number => isSafeInteger(index) && index >= 0 && index < size;
const isQuarterProbability = (value: unknown): value is AlgebraicScalar => isCanonicalSignedRational(value) &&
    value.numerator >= 0 && value.numerator <= value.denominator && 4 % value.denominator === 0;
const quarterWeight = (value: AlgebraicScalar) => value.numerator * (4 / value.denominator);
const sameExactRow = (value: unknown, row: readonly AlgebraicScalar[]) => sameExactMatrix([value], [row]);

export function isFiniteStateTransitionProblem(value: unknown): value is FiniteStateTransitionProblem {
    if (!isRecord(value) || !isModel(value.model)) return false;
    const {model} = value;
    const transition = transitionMatrix(model);
    if (!sameExactMatrix(value.transition, transition)) return false;
    const size = transition.length;
    switch (value.kind) {
        case 'matrix-power-prediction': {
            const {initial, steps, powers, focus} = value;
            if (!isDenseArray(initial) || initial.length !== size || !initial.every(isQuarterProbability) ||
                initial.reduce((sum, probability) => sum + quarterWeight(probability), 0) !== 4 ||
                !isSafeInteger(steps) || steps < 2 || steps > 4 || !isIndex(focus, size) ||
                !isDenseArray(powers) || powers.length !== steps) return false;
            const expected = predictMatrixPower(model, initial, steps, focus);
            return expected.powers.every((matrix, i) => sameExactMatrix(powers[i], matrix)) &&
                sameExactRow(value.distribution, expected.distribution);
        }
        case 'limiting-matrix-interpretation': {
            if (model.family === 'swap' || !isDenseArray(value.focus) || value.focus.length !== 2) return false;
            const [i, j] = value.focus;
            return isIndex(i, size) && isIndex(j, size) && sameExactMatrix(value.limit, limitingMatrix(model, [i, j]).limit);
        }
        case 'invariant-distribution-interpretation': {
            if (model.family === 'absorbing') return false;
            const expected = invariantDistribution(model);
            return sameExactRow(value.stationary, expected.stationary) && sameExactMatrix(value.evenPower, expected.evenPower);
        }
        default: return false;
    }
}
