import type {PlaneCoordinatePair, PlaneGridMotionPolygon, PlaneGridMotionProblem, PlaneMotion} from '../../../types/geometry-problems.ts';
import {isPlaneGridMotionProblem} from '../../../types/problem-guards/plane-grid-motion.ts';
import {transformPoint} from '../plane-motion-math.ts';

type MotionInput = Omit<PlaneGridMotionProblem, 'images'>;

function mapPolygon(source: PlaneGridMotionPolygon, mapper: (point: PlaneCoordinatePair) => PlaneCoordinatePair): PlaneGridMotionPolygon {
    const [a, b, c, d, e, f] = source;
    return [mapper(a), mapper(b), mapper(c), mapper(d), mapper(e), mapper(f)];
}

function about([x, y]: PlaneCoordinatePair, [pivotX, pivotY]: PlaneCoordinatePair, motion: PlaneMotion): PlaneCoordinatePair {
    const [resultX, resultY] = transformPoint([x - pivotX, y - pivotY], motion);
    return [resultX + pivotX, resultY + pivotY];
}

export function buildPlaneGridMotion(input: MotionInput): PlaneGridMotionProblem | undefined {
    const {source, reflection, rotation, translation} = input;
    const vertical = reflection.axis === 'vertical';
    const axisOrigin = vertical ? [reflection.coordinate, 0] as const : [0, reflection.coordinate] as const;
    const reflected = mapPolygon(source, point => about(point, axisOrigin, {kind: 'reflection', axis: vertical ? 'y' : 'x'}));
    const rotated = mapPolygon(source, point => about(point, rotation.center, {kind: 'rotation', quarterTurns: rotation.quarterTurns}));
    const translated = mapPolygon(source, point => transformPoint(point, {kind: 'translation', offset: translation.offset}));
    const data = {...input, images: {reflection: reflected, rotation: rotated, translation: translated}} satisfies PlaneGridMotionProblem;

    return isPlaneGridMotionProblem(data) ? data : undefined;
}
