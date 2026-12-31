import type {SolidMeasureCoefficient, SolidMeasurementGeometry, SolidMeasurementSceneProblem} from '../solid-measurement-scene.ts';
import {isRecord, isSafeInteger} from './values.ts';

const dimension = (value: unknown): value is number => isSafeInteger(value) && value > 0 && value <= 40;
const whole = (numerator: number): SolidMeasureCoefficient => ({numerator, denominator: 1});
const thirds = (numerator: number): SolidMeasureCoefficient => numerator % 3 === 0
    ? whole(numerator / 3) : {numerator, denominator: 3};

export function exactSolidMeasures(geometry: SolidMeasurementGeometry): SolidMeasurementSceneProblem['measures'] {
    switch (geometry.figure) {
        case 'rectangular-prism': {
            const {width, depth, height} = geometry;
            return {surface: whole(2 * (width * depth + width * height + depth * height)), interior: whole(width * depth * height)};
        }
        case 'square-pyramid': {
            const {side, height, slantHeight} = geometry;
            return {surface: whole(side ** 2 + 2 * side * slantHeight), interior: thirds(side ** 2 * height)};
        }
        case 'cylinder': {
            const {radius, height} = geometry;
            return {surface: whole(2 * radius * (radius + height)), interior: whole(radius ** 2 * height)};
        }
        case 'cone': {
            const {radius, height, slantHeight} = geometry;
            return {surface: whole(radius * (radius + slantHeight)), interior: thirds(radius ** 2 * height)};
        }
        case 'sphere': {
            const {radius} = geometry;
            return {surface: whole(4 * radius ** 2), interior: thirds(4 * radius ** 3)};
        }
    }
}

function isSolidGeometry(value: unknown): value is SolidMeasurementGeometry {
    if (!isRecord(value)) return false;
    switch (value.figure) {
        case 'rectangular-prism': return dimension(value.width) && dimension(value.depth) && dimension(value.height);
        case 'square-pyramid': return dimension(value.side) && dimension(value.height) && dimension(value.slantHeight)
            && value.side % 2 === 0 && (value.side / 2) ** 2 + value.height ** 2 === value.slantHeight ** 2;
        case 'cylinder': return dimension(value.radius) && dimension(value.height);
        case 'cone': return dimension(value.radius) && dimension(value.height) && dimension(value.slantHeight)
            && value.radius ** 2 + value.height ** 2 === value.slantHeight ** 2;
        case 'sphere': return dimension(value.radius);
        default: return false;
    }
}

function matchesCoefficient(value: unknown, coefficient: SolidMeasureCoefficient): boolean {
    return isRecord(value) && value.numerator === coefficient.numerator && value.denominator === coefficient.denominator;
}

export function isSolidMeasurementSceneProblem(value: unknown): value is SolidMeasurementSceneProblem {
    if (!isRecord(value) || value.kind !== 'solid-measurement-scene' || value.lengthUnit !== 'cm'
        || (value.goal !== 'surface' && value.goal !== 'interior') || !isSolidGeometry(value.geometry)
        || !isRecord(value.measures)) return false;
    const expected = exactSolidMeasures(value.geometry);
    return matchesCoefficient(value.measures.surface, expected.surface) && matchesCoefficient(value.measures.interior, expected.interior);
}
