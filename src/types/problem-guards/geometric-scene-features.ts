import type {GeometricSceneFeaturesProblem, GeometricScenePoint, GeometricSceneSegment} from '../geometric-scene-features.ts';

export const geometricSceneSites = ['school', 'station', 'library'] as const;
export const facadeFeatures = ['point', 'line', 'line-segment', 'angle', 'plane'] as const;
export const sceneSolidFeatures = ['prism', 'cylinder'] as const;
export const sceneRelations = ['parallel', 'perpendicular', 'intersection'] as const;

function boundedInteger(value: unknown, min: number, max: number): value is number {
    return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

function isPoint(value: unknown): value is GeometricScenePoint {
    return Array.isArray(value) && value.length === 2 && value.every(component => boundedInteger(component, -15, 15));
}

function difference([x, y]: GeometricScenePoint, [u, v]: GeometricScenePoint): GeometricScenePoint {
    return [x - u, y - v];
}

function cross([x, y]: GeometricScenePoint, [u, v]: GeometricScenePoint): number {
    return x * v - y * u;
}

function dot([x, y]: GeometricScenePoint, [u, v]: GeometricScenePoint): number {
    return x * u + y * v;
}

function isSegment(value: unknown): value is GeometricSceneSegment {
    return Array.isArray(value) && value.length === 2 && isPoint(value[0]) && isPoint(value[1]) &&
        (value[0][0] !== value[1][0] || value[0][1] !== value[1][1]);
}

function containsInterior([start, end]: GeometricSceneSegment, point: GeometricScenePoint): boolean {
    const direction = difference(end, start);
    const offset = difference(point, start);
    const along = dot(direction, offset);
    return cross(direction, offset) === 0 && along > 0 && along < dot(direction, direction);
}

export function isGeometricSceneFeaturesProblem(value: unknown): value is GeometricSceneFeaturesProblem {
    if (!value || typeof value !== 'object') return false;
    const scene = value as GeometricSceneFeaturesProblem;
    if (scene.kind !== 'geometric-scene-features' || !geometricSceneSites.includes(scene.site)) return false;
    if (scene.scene === 'facade') {
        return facadeFeatures.includes(scene.feature) && boundedInteger(scene.width, 10, 14) &&
            boundedInteger(scene.height, 5, 7) && boundedInteger(scene.roofRise, 2, 4) &&
            boundedInteger(scene.railLength, 3, 5);
    }
    if (scene.scene === 'objects') {
        return sceneSolidFeatures.includes(scene.feature) && Array.isArray(scene.locker) && scene.locker.length === 3 &&
            boundedInteger(scene.locker[0], 4, 6) && boundedInteger(scene.locker[1], 2, 3) &&
            boundedInteger(scene.locker[2], 5, 7) && Array.isArray(scene.bollard) && scene.bollard.length === 2 &&
            boundedInteger(scene.bollard[0], 1, 2) && boundedInteger(scene.bollard[1], 4, 6);
    }
    if (scene.scene !== 'street' || !sceneRelations.includes(scene.relation) ||
        !isSegment(scene.first) || !isSegment(scene.second)) return false;
    const first = difference(scene.first[1], scene.first[0]);
    const second = difference(scene.second[1], scene.second[0]);
    const determinant = cross(first, second);
    if (scene.relation === 'parallel') {
        return scene.crossing === null && determinant === 0 && cross(first, difference(scene.second[0], scene.first[0])) !== 0;
    }
    return determinant !== 0 && (dot(first, second) === 0) === (scene.relation === 'perpendicular') &&
        isPoint(scene.crossing) && containsInterior(scene.first, scene.crossing) && containsInterior(scene.second, scene.crossing);
}
