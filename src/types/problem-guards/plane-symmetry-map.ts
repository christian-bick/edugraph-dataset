import type {PlaneCoordinatePair, PlaneMotion, PlaneTransformationProblem} from '../geometry-problems.ts';
import {transformPoint} from '../plane-motion-math.ts';
import {isRecord} from './values.ts';

export type SymmetryMotion = Extract<PlaneMotion, {kind: 'rotation' | 'reflection'}>;
export type PlaneSymmetryTrial = Readonly<{
    motions: readonly [SymmetryMotion];
    stages: readonly [source: readonly PlaneCoordinatePair[], image: readonly PlaneCoordinatePair[]];
    correspondingMeasures: readonly [number, number];
}>;
export type PlaneSymmetryMapProblem = PlaneTransformationProblem & Readonly<{
    relation: 'symmetry'; trials: readonly [PlaneSymmetryTrial];
}>;

const equal = ([x, y]: PlaneCoordinatePair, [u, v]: PlaneCoordinatePair): boolean => x === u && y === v;

export function tracePlaneSymmetry({stages: [source, image]}: PlaneSymmetryTrial) {
    const vertices = image.map(point => source.findIndex(before => equal(before, point)));
    const sameBoundary = vertices.every((next, index) => {
        const neighbor = vertices[(index + 1) % vertices.length]!;
        return next !== -1 && neighbor !== -1 &&
            (Math.abs(next - neighbor) === 1 || Math.abs(next - neighbor) === source.length - 1);
    });
    return {vertices, sameBoundary};
}

function isMotion(value: unknown): value is SymmetryMotion {
    if (!isRecord(value)) return false;
    return value.kind === 'rotation' ? value.quarterTurns === 1 || value.quarterTurns === 2 || value.quarterTurns === 3
        : value.kind === 'reflection' && typeof value.axis === 'string' && ['x', 'y', 'y=x', 'y=-x'].includes(value.axis);
}

function point(value: unknown): value is PlaneCoordinatePair {
    return Array.isArray(value) && value.length === 2 &&
        Array.from(value).every(number => typeof number === 'number' && Number.isSafeInteger(number) && Math.abs(number) <= 12);
}

function convexBoundary(points: readonly PlaneCoordinatePair[]): boolean {
    if (new Set(points.map(pair => pair.join('/'))).size !== points.length) return false;
    const side = ([x, y]: PlaneCoordinatePair, [u, v]: PlaneCoordinatePair, [a, b]: PlaneCoordinatePair) =>
        (u - x) * (b - y) - (v - y) * (a - x);
    const orientation = Math.sign(side(points[0]!, points[1]!, points[2]!));
    return points.every((start, index) => {
        const endIndex = (index + 1) % points.length, end = points[endIndex]!;
        return points.every((point, position) => position === index || position === endIndex || orientation * side(start, end, point) > 0);
    });
}

export function isPlaneSymmetryMapProblem(value: unknown): value is PlaneSymmetryMapProblem {
    if (!isRecord(value) || value.kind !== 'plane-transformation-relations' || value.relation !== 'symmetry' ||
        !Array.isArray(value.trials) || value.trials.length !== 1) return false;
    const trial = value.trials[0];
    if (!isRecord(trial) || !Array.isArray(trial.motions) || trial.motions.length !== 1 || !isMotion(trial.motions[0]) ||
        !Array.isArray(trial.stages) || trial.stages.length !== 2 ||
        !Array.isArray(trial.correspondingMeasures) || trial.correspondingMeasures.length !== 2) return false;
    const [source, image] = trial.stages;
    const motion = trial.motions[0];
    if (!Array.isArray(source) || !Array.isArray(image) || (source.length !== 6 && source.length !== 8) ||
        source.length !== image.length || !Array.from(source).every(point) || !Array.from(image).every(point) ||
        !convexBoundary(source)) return false;
    const a = source[0]!, b = source[1]!;
    const side = Math.hypot(a[0] - b[0], a[1] - b[1]);
    return trial.correspondingMeasures[0] === side && trial.correspondingMeasures[1] === side &&
        source.every((value, i) => equal(transformPoint(value, motion), image[i]!));
}
