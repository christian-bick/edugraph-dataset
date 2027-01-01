import {GeneratorValidationError} from '../../lib/errors.ts';
import {random} from '../../lib/random.ts';
import type {PlaneCoordinatePair, PlaneMotion, PlaneReflectionAxis} from '../../types/geometry-problems.ts';
import {transformPoint} from '../../types/plane-motion-math.ts';
import type {PlaneSymmetryMapProblem, SymmetryMotion} from '../../types/problem-guards/plane-symmetry-map.ts';

function choose<T>(values: readonly T[]): T {
    return values[Math.floor(random() * values.length)]!;
}

function reflectionBoundary(axis: PlaneReflectionAxis, matching: boolean): readonly PlaneCoordinatePair[] {
    const width = choose([4, 5, 6]), inset = choose([1, 2]), height = choose([2, 3]);
    const horizontal: readonly PlaneCoordinatePair[] = [[-width, 0], [-inset, -height], [inset, -height],
        [width, 0], [inset, height + Number(!matching)], [-inset, height + Number(!matching)]];
    const orient = ([x, y]: PlaneCoordinatePair): PlaneCoordinatePair => {
        switch (axis) {
            case 'x': return [x, y];
            case 'y': return [-y, x];
            case 'y=x': return [x - y, x + y];
            case 'y=-x': return [x + y, y - x];
        }
    };
    return horizontal.map(orient);
}

function rotationBoundary(turns: 1 | 2 | 3, matching: boolean): readonly PlaneCoordinatePair[] {
    const wide = choose([3, 4, 5]), narrow = choose([1, 2]);
    const xScale = turns === 2 ? choose([1, 2]) : 1;
    const original: readonly PlaneCoordinatePair[] = [[wide, narrow], [narrow, wide], [-narrow, wide], [-wide, narrow],
        [-wide, -narrow], [-narrow, -wide], [narrow, -wide], [wide, -narrow]];
    return original.map(([x, y], index) => [x * xScale + Number(!matching && index === 0), y]);
}

export function drawSymmetryMap(motionKinds: readonly PlaneMotion['kind'][] | 'concealed'): PlaneSymmetryMapProblem {
    const kind = motionKinds[0];
    if (motionKinds.length !== 1 || (kind !== 'reflection' && kind !== 'rotation')) {
        throw new GeneratorValidationError('plane-transformation-relations', 'A proposed symmetry needs one reflection or rotation.');
    }
    const motion: SymmetryMotion = kind === 'reflection' ? {kind, axis: choose(['x', 'y', 'y=x', 'y=-x'] as const)}
        : {kind, quarterTurns: choose([1, 2, 3] as const)};
    const matching = random() < 0.5;
    const source = motion.kind === 'reflection' ? reflectionBoundary(motion.axis, matching) : rotationBoundary(motion.quarterTurns, matching);
    const image = source.map(point => transformPoint(point, motion));
    const a = source[0]!, b = source[1]!, side = Math.hypot(a[0] - b[0], a[1] - b[1]);
    return {kind: 'plane-transformation-relations', relation: 'symmetry',
        trials: [{motions: [motion], stages: [source, image], correspondingMeasures: [side, side]}]};
}
