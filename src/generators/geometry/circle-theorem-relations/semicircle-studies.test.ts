import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {isCircleTheorem, makeDiameterTangentConstruction} from '../../../types/circle-theorem-problems.ts';
import type {PlaneCoordinatePair as Point} from '../../../types/geometry-problems.ts';
import {CircleTheoremRelationsGenerator} from './generator.ts';

const generator = new CircleTheoremRelationsGenerator();
const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const dot = (a: Point, b: Point, vertex: Point) => (a[0] - vertex[0]) * (b[0] - vertex[0]) + (a[1] - vertex[1]) * (b[1] - vertex[1]);

it('gives both acute vertices varied exact measures and a diameter through the center', () => {
    const vertices = new Set<string>(), measures = new Set<number>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({relation: 'semicircle-angle'});
        const {angleStudy, a, b, c, center, radius} = data;
        const {givenVertex, givenDegrees, missingDegrees} = angleStudy!;
        const [vertex, adjacent] = givenVertex === 'A' ? [a, b] : [b, a];
        const cosine = dot(adjacent, c, vertex) / (distance(adjacent, vertex) * distance(c, vertex));
        expect(Math.acos(cosine) * 180 / Math.PI).toBeCloseTo(givenDegrees, 8);
        expect(givenDegrees + missingDegrees).toBe(90);
        expect(distance(a, b)).toBeCloseTo(2 * radius, 10);
        expect(distance(a, center)).toBeCloseTo(radius, 10);
        expect(dot(a, b, c)).toBeCloseTo(0, 10);
        expect(isCircleTheorem(data)).toBe(true);
        expect(isCircleTheorem({...data, angleStudy: {...angleStudy!, missingDegrees: 1}})).toBe(false);
        vertices.add(givenVertex);
        measures.add(givenDegrees);
    }
    expect(vertices).toEqual(new Set(['A', 'B']));
    expect(measures.size).toBeGreaterThan(7);
});

it('constructs two distinct common points and exact perpendiculars throughout the allowed digital range', () => {
    for (const distanceRatio of [1.01, 1.2, 1.6, 2, 2.85, 3.5]) {
        for (const bearing of [0, 17, 91, 150, 278, 359]) {
            const data = makeDiameterTangentConstruction([3, -1], 4, bearing, distanceRatio);
            expect(isCircleTheorem(data)).toBe(true);
            const {center, radius, tangentStudy} = data;
            const {auxiliaryCenter, auxiliaryRadius, external, contacts: [first, second]} = tangentStudy!;
            expect(distance(center, external)).toBeCloseTo(4 * distanceRatio, 10);
            expect(distance(center, auxiliaryCenter)).toBeCloseTo(auxiliaryRadius, 10);
            expect(distance(external, auxiliaryCenter)).toBeCloseTo(auxiliaryRadius, 10);
            expect(distance(first, second)).toBeGreaterThan(0);
            for (const contact of [first, second]) {
                expect(distance(center, contact)).toBeCloseTo(radius, 10);
                expect(distance(auxiliaryCenter, contact)).toBeCloseTo(auxiliaryRadius, 10);
                expect(dot(center, external, contact)).toBeCloseTo(0, 10);
            }
        }
    }
    expect(() => makeDiameterTangentConstruction([0, 0], 4, 0, 1)).toThrow('outside');
});

it('selects the expanded profiles from the exact authored mathematical labels', () => {
    expect(generateWithLabels(generator, [Area.DiameterAngleTheorem, Area.TriangleAngleSum, Area.AngleCalculation, Scope.DegreeScale])?.data.angleStudy).toBeDefined();
    expect(generateWithLabels(generator, [Area.DiameterAngleTheorem, Area.TangentRadiusRelation])?.data.tangentStudy).toBeDefined();
    expect(generateWithLabels(generator, [Area.DiameterAngleTheorem])?.data.tangentStudy).toBeUndefined();
});
