import type {MotifTransformationProblem, OrnamentMotif, OrnamentMotion, PlaneCoordinatePair} from '../geometry-problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

export const ornamentFrame = {width: 48, height: 16} as const;
export const motifOrientations = [0, 1, 2, 3] as const;

/** Unequal arms and unequal notch dimensions rule out any self-symmetry. */
export const ornamentMotifTemplates = [
    [[-2, -2], [2, -2], [2, -1], [0, -1], [0, 2], [-2, 2]],
    [[-2, -2], [2, -2], [2, 0], [1, 0], [1, 2], [-2, 2]]
] as const satisfies readonly OrnamentMotif[];

export function turnMotifPoint([x, y]: PlaneCoordinatePair, turn: typeof motifOrientations[number]): PlaneCoordinatePair {
    switch (turn) {
        case 0: return [x, y];
        case 1: return [-y, x];
        case 2: return [-x, -y];
        case 3: return [y, -x];
    }
}

export function mapOrnamentMotif([a, b, c, d, e, f]: OrnamentMotif, transform: (point: PlaneCoordinatePair) => PlaneCoordinatePair): OrnamentMotif {
    return [transform(a), transform(b), transform(c), transform(d), transform(e), transform(f)];
}

export function moveMotifPoint([x, y]: PlaneCoordinatePair, motion: OrnamentMotion): PlaneCoordinatePair {
    switch (motion.kind) {
        case 'translation': return [x + motion.offset[0], y + motion.offset[1]];
        case 'reflection': return [2 * motion.axisX - x, y];
        case 'rotation': {
            const [centerX, centerY] = motion.center;
            const [dx, dy] = turnMotifPoint([x - centerX, y - centerY], motion.quarterTurns);
            return [centerX + dx, centerY + dy];
        }
    }
}

const samePoint = ([x, y]: PlaneCoordinatePair, [otherX, otherY]: PlaneCoordinatePair) => x === otherX && y === otherY;
const sameMotif = (first: OrnamentMotif, second: OrnamentMotif) => first.every((point, index) => samePoint(point, second[index]!));

export function ornamentMotifCenter(motif: OrnamentMotif): PlaneCoordinatePair {
    const xs = motif.map(([x]) => x);
    const ys = motif.map(([, y]) => y);
    return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
}

function isIntegerPair(value: unknown): value is PlaneCoordinatePair {
    return isDenseArray(value) && value.length === 2 && value.every(isSafeInteger);
}

function isInteriorPoint(value: unknown): value is PlaneCoordinatePair {
    return isIntegerPair(value) && value[0] > 0 && value[0] < ornamentFrame.width && value[1] > 0 && value[1] < ornamentFrame.height;
}

function isMotif(value: unknown): value is OrnamentMotif {
    return isDenseArray(value) && value.length === 6 && value.every(isInteriorPoint);
}

function isMotion(value: unknown): value is OrnamentMotion {
    if (!isRecord(value)) return false;
    switch (value.kind) {
        case 'translation':
            return isIntegerPair(value.offset) && value.offset[0] !== 0 && value.offset[1] === 0;
        case 'reflection':
            return isSafeInteger(value.axisX) && value.axisX > 0 && value.axisX < ornamentFrame.width;
        case 'rotation':
            return isInteriorPoint(value.center) && (value.quarterTurns === 1 || value.quarterTurns === 3);
        default: return false;
    }
}

function isOrientedTemplate(motif: OrnamentMotif): boolean {
    const [centerX, centerY] = ornamentMotifCenter(motif);
    return ornamentMotifTemplates.some(template => motifOrientations.some(turn => sameMotif(motif,
        mapOrnamentMotif(template, point => {
            const [x, y] = turnMotifPoint(point, turn);
            return [x + centerX, y + centerY];
        }))));
}

export function isMotifTransformationProblem(value: unknown): value is MotifTransformationProblem {
    if (!isRecord(value) || value.kind !== 'motif-transformations'
        || (value.sourceIndex !== 2 && value.sourceIndex !== 3) || value.targetIndex !== 5 - value.sourceIndex
        || !isMotion(value.motion) || !isDenseArray(value.motifs) || value.motifs.length !== 6
        || !value.motifs.every(isMotif)) return false;

    const motifs = value.motifs;
    const motion = value.motion;
    const [first, second, middleA, middleB] = [motifs[0]!, motifs[1]!, motifs[2]!, motifs[3]!];
    const [firstX, firstY] = ornamentMotifCenter(first);
    const [secondX, secondY] = ornamentMotifCenter(second);
    const step = secondX - firstX;
    if (firstY !== secondY || (step !== 6 && step !== 8) || !isOrientedTemplate(first)) return false;

    const repeats = motifs.every((motif, index) => {
        const base = index % 2 === 0 ? first : second;
        return sameMotif(motif, mapOrnamentMotif(base, ([x, y]) => [x + 2 * step * Math.floor(index / 2), y]));
    });
    const [source, target] = value.sourceIndex === 2 ? [middleA, middleB] : [middleB, middleA];
    return repeats && sameMotif(target, mapOrnamentMotif(source, point => moveMotifPoint(point, motion)));
}
