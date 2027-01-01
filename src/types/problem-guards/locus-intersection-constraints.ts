import type {LocusConfiguration, LocusIntersectionConstraintsProblem, LocusRadiusCase} from '../locus-intersection-constraints.ts';
import {isDenseArray, isRecord} from './values.ts';

function lineCircle(distance: number, radius: number): LocusRadiusCase {
    const square = radius ** 2 - distance ** 2;
    if (square < 0) return {radius, relation: 'separate', points: []};
    if (square === 0) return {radius, relation: 'line-tangent', points: [{x: 0, y: 0}]};
    const offset = Math.sqrt(square);
    return {radius, relation: 'secant', points: [{x: -offset, y: 0}, {x: offset, y: 0}]};
}

function twoCircles(distance: number, fixed: number, radius: number): LocusRadiusCase {
    if (distance > fixed + radius) return {radius, relation: 'separate', points: []};
    if (distance < Math.abs(fixed - radius)) return {radius, relation: 'contained', points: []};
    const numerator = distance ** 2 + fixed ** 2 - radius ** 2;
    const denominator = 2 * distance;
    const x = numerator / denominator;
    if (distance === fixed + radius) return {radius, relation: 'external-tangent', points: [{x, y: 0}]};
    if (distance === Math.abs(fixed - radius)) return {radius, relation: 'internal-tangent', points: [{x, y: 0}]};
    const y = Math.sqrt((denominator * fixed) ** 2 - numerator ** 2) / denominator;
    return {radius, relation: 'secant', points: [{x, y: -y}, {x, y}]};
}

export function buildLocusIntersectionConstraints(config: LocusConfiguration, initialRadius: number): LocusIntersectionConstraintsProblem {
    const {distance} = config;
    const tangentRadii = config.arrangement === 'line-circle' ? [distance] as const
        : [Math.abs(distance - config.fixedRadius), distance + config.fixedRadius] as const;
    const maximum = tangentRadii.at(-1)! + 2;
    const cases = Array.from({length: maximum}, (_, index) => {
        const radius = index + 1;
        return config.arrangement === 'line-circle' ? lineCircle(distance, radius) : twoCircles(distance, config.fixedRadius, radius);
    });
    return {kind: 'locus-intersection-constraints', ...config, tangentRadii, initialRadius, cases};
}

const positiveSmall = (value: unknown): value is number =>
    typeof value === 'number' && Number.isSafeInteger(value) && value >= 1 && value <= 28;

function sameCase(value: unknown, expected: LocusRadiusCase): boolean {
    return isRecord(value) && value.radius === expected.radius && value.relation === expected.relation
        && isDenseArray(value.points) && value.points.length === expected.points.length
        && value.points.every((point, index) => isRecord(point) && point.x === expected.points[index]!.x && point.y === expected.points[index]!.y);
}

export function isLocusIntersectionConstraintsProblem(value: unknown): value is LocusIntersectionConstraintsProblem {
    if (!isRecord(value) || value.kind !== 'locus-intersection-constraints' || !positiveSmall(value.distance)
        || value.distance < 2 || !positiveSmall(value.initialRadius)
        || !isDenseArray(value.tangentRadii) || !isDenseArray(value.cases)) return false;
    const {arrangement, distance, fixedRadius} = value;
    if (arrangement !== 'line-circle' && (arrangement !== 'two-circles' || !positiveSmall(fixedRadius)
        || Math.abs(distance - fixedRadius) < 2 || distance + fixedRadius > 26)) return false;
    const config: LocusConfiguration = arrangement === 'line-circle' ? {arrangement, distance}
        : {arrangement, distance, fixedRadius: fixedRadius as number};
    const expected = buildLocusIntersectionConstraints(config, value.initialRadius);
    return value.initialRadius <= expected.cases.length
        && value.tangentRadii.length === expected.tangentRadii.length
        && value.tangentRadii.every((radius, index) => radius === expected.tangentRadii[index])
        && value.cases.length === expected.cases.length && value.cases.every((entry, index) => sameCase(entry, expected.cases[index]!));
}
