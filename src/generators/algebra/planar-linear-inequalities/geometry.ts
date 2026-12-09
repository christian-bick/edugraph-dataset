import type {PlaneLine, PlanePoint} from '../../../types/equations-and-slope.ts';
import type {PlaneInequality} from '../../../types/planar-inequality-problems.ts';
import {halfPlaneContains} from '../../../types/problem-guards/planar-inequality.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';

function intersection(first: PlaneLine, second: PlaneLine): PlanePoint | null {
    const determinant = first.a * second.b - second.a * first.b;
    if (determinant === 0) return null;
    const exact = (numerator: number) => makeSignedRational(numerator * Math.sign(determinant), Math.abs(determinant));
    return {x: exact(first.c * second.b - second.c * first.b), y: exact(first.a * second.c - second.a * first.c)};
}

const coordinate = ({numerator, denominator}: PlanePoint['x']) => numerator / denominator;

/** Boundary intersections are rational. Only the ordering of vertices for SVG uses angles. */
export function vertices(lines: readonly PlaneInequality[]): PlanePoint[] {
    const points = new Map<string, PlanePoint>();
    lines.forEach((first, index) => {
        for (const second of lines.slice(index + 1)) {
            const point = intersection(first, second);
            if (point && lines.every(line => halfPlaneContains(line, point, true))) {
                points.set(JSON.stringify(point), point);
            }
        }
    });
    const result = [...points.values()];
    if (result.length < 3) return result;
    const centerX = result.reduce((sum, p) => sum + coordinate(p.x), 0) / result.length;
    const centerY = result.reduce((sum, p) => sum + coordinate(p.y), 0) / result.length;
    const angle = (p: PlanePoint) => Math.atan2(coordinate(p.y) - centerY, coordinate(p.x) - centerX);
    return result.sort((first, second) => angle(first) - angle(second));
}

export function windowEdges(extent: number): PlaneInequality[] {
    return [
        {a: 1, b: 0, c: -extent, relation: '≥'}, {a: 1, b: 0, c: extent, relation: '≤'},
        {a: 0, b: 1, c: -extent, relation: '≥'}, {a: 0, b: 1, c: extent, relation: '≤'}
    ];
}
