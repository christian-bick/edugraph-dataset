import type {PlaneCoordinatePair} from './geometry-problems.ts';

export type LinePositionKind = 'parallel' | 'perpendicular' | 'oblique';
export type LabelledLine = Readonly<{name: string; through: PlaneCoordinatePair; direction: PlaneCoordinatePair}>;
export type LinePosition = Readonly<{kind: LinePositionKind; first: LabelledLine; second: LabelledLine}>;

const determinant = ([a, b]: PlaneCoordinatePair, [c, d]: PlaneCoordinatePair): number => a * d - b * c;

export function classifyLinePosition(first: LabelledLine, second: LabelledLine): LinePositionKind | undefined {
    const [u, v] = first.direction;
    const [a, b] = second.direction;
    if ((!u && !v) || (!a && !b)) return undefined;
    if (determinant(first.direction, second.direction) === 0) {
        const [x, y] = first.through;
        const [p, q] = second.through;
        return determinant(first.direction, [p - x, q - y]) !== 0 ? 'parallel' : undefined;
    }
    return u * a + v * b === 0 ? 'perpendicular' : 'oblique';
}

export function lineMeetingPoint(first: LabelledLine, second: LabelledLine): PlaneCoordinatePair | undefined {
    const divisor = determinant(first.direction, second.direction);
    if (!divisor) return undefined;
    const [x, y] = first.through;
    const [p, q] = second.through;
    const scale = determinant([p - x, q - y], second.direction) / divisor;
    return [x + scale * first.direction[0], y + scale * first.direction[1]];
}
