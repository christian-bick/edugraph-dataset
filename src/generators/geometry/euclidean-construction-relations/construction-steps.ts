import type {
    ConstructionCircle,
    ConstructionFold,
    ConstructionPair,
    ConstructionPoint,
    ConstructionStep,
    ConstructionStroke,
    EuclideanConstructionProblem
} from '../../../types/euclidean-construction-problems.ts';

export type Frame = Omit<EuclideanConstructionProblem, 'result' | 'method'>;
export const pt = (x: number, y: number): ConstructionPoint => ({x, y});
export const stroke = (kind: ConstructionStroke['kind'], id: string, a: string, b: string): ConstructionStroke => ({
    kind,
    id,
    through: [a, b]
});
export const circle = (id: string, center: string, a: string, b: string): ConstructionCircle => ({
    kind: 'circle',
    id,
    center,
    span: [a, b]
});
export const cross = (
    a: string,
    b: string,
    points: readonly string[],
    selection?: Extract<ConstructionStep, {kind: 'intersection'}>['selection']
): ConstructionStep => ({kind: 'intersection', on: [a, b], points, ...(selection && {selection})});
export const foldPoints = (
    id: string,
    axis: ConstructionPair,
    from: string,
    to: string,
    images: readonly ConstructionPair[] = []
): ConstructionFold => ({kind: 'fold', id, axis, align: {points: [from, to]}, images});
export const foldLines = (
    id: string,
    axis: ConstructionPair,
    first: string,
    second: string,
    through: string
): ConstructionFold => ({kind: 'fold', id, axis, align: {strokes: [first, second], through}, images: []});

export const foldThrough = (id: string, a: string, b: string): ConstructionFold => ({
    kind: 'fold',
    id,
    axis: [a, b],
    align: {throughPoints: [a, b]},
    images: []
});
