import {Area} from 'edugraph-ts';
import {random} from '../../../lib/random.ts';
import type {PlaneCoordinatePair} from '../../../types/geometry-problems.ts';
import type {LinePosition, LinePositionKind} from '../../../types/line-position.ts';
import type {GeometryPrimitivesProblem} from '../../../types/problems.ts';

export const linePositionProfiles = [
    [[Area.Line, Area.ParallelismRelation], 'position-parallel'],
    [[Area.Line, Area.PerpendicularityRelation], 'position-perpendicular'],
    [[Area.Line, Area.IntersectionRelation], 'position-oblique']
] as const;
export type LinePositionProfile = typeof linePositionProfiles[number][1];
type PairNames = readonly [string, string];

const positionKind: Record<LinePositionProfile, LinePositionKind> = {
    'position-parallel': 'parallel', 'position-perpendicular': 'perpendicular', 'position-oblique': 'oblique'
};
const directions = [[3, 1], [1, 2], [4, -1], [1, -3], [3, 2], [2, -3], [1, 0], [0, 1]] as const;
const obliqueDirections = [[2, -1], [-1, -4], [1, 2], [4, 1], [3, -1], [3, 1], [1, 2], [2, 1]] as const;

export function isLinePositionProfile(value: unknown): value is LinePositionProfile {
    return typeof value === 'string' && Object.hasOwn(positionKind, value);
}

export function positionProblem(profile: LinePositionProfile, names: PairNames): GeometryPrimitivesProblem {
    const index = Math.floor(random() * directions.length);
    const direction = directions[index]!;
    const [u, v] = direction;
    const kind = positionKind[profile];
    const through: PlaneCoordinatePair = [Math.floor(random() * 5) - 2, Math.floor(random() * 5) - 2];
    const otherDirection = kind === 'parallel' ? direction : kind === 'perpendicular' ? [-v, u] as const : obliqueDirections[index]!;
    const displacement = kind === 'parallel' ? 3 + Math.floor(random() * 3) : 0;
    const position: LinePosition = {
        kind,
        first: {name: names[0], through, direction},
        second: {name: names[1], through: [through[0] - Math.sign(v) * displacement, through[1] + Math.sign(u) * displacement],
            direction: otherDirection}
    };
    return {primitiveKind: kind === 'parallel' ? 'parallel-lines' : kind === 'perpendicular' ? 'perpendicular-lines' : 'line',
        position};
}
