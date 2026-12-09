import type {ConstructionPoint, ConstructionStep} from '../../../types/euclidean-construction-problems.ts';
import {type Frame, pt, stroke, circle, cross} from './construction-steps.ts';

type Points = Record<string, ConstructionPoint>;
const length = (p: ConstructionPoint, q: ConstructionPoint) => Math.hypot(q.x - p.x, q.y - p.y);

/** The two equal-radius arcs meet at the equilateral-triangle vertices on opposite sides of the given segment. */
function perpendicularBisector(
    points: Points,
    steps: ConstructionStep[],
    a: string,
    b: string,
    u: string,
    v: string,
    id: string
) {
    const p = points[a]!,
        q = points[b]!,
        x = (p.x + q.x) / 2,
        y = (p.y + q.y) / 2;
    const dx = (Math.sqrt(3) * (p.y - q.y)) / 2,
        dy = (Math.sqrt(3) * (q.x - p.x)) / 2;
    points[u] = pt(x + dx, y + dy);
    points[v] = pt(x - dx, y - dy);
    const first = 'c' + a + b,
        second = 'c' + b + a;
    steps.push(circle(first, a, a, b), circle(second, b, a, b), cross(first, second, [u, v]), stroke('line', id, u, v));
}

/** At each base vertex, the two equidistant points C and E on the sides define the bisecting diagonal of a rhombus. */
function internalBisector(points: Points, steps: ConstructionStep[], vertex: 'A' | 'B', e: string, u: string, id: string) {
    const p = points[vertex]!,
        c = points.C!,
        distance = length(p, c);
    points[e] = pt(p.x + (vertex === 'A' ? distance : -distance), 0);
    points[u] = pt(c.x + points[e]!.x - p.x, c.y);
    const first = 'c' + vertex,
        second = 'c' + e,
        third = 'c' + u;
    steps.push(
        circle(first, vertex, vertex, 'C'),
        cross(first, 'AB', [e]),
        circle(second, e, vertex, 'C'),
        circle(third, 'C', vertex, 'C'),
        cross(second, third, [vertex, u]),
        stroke('ray', id, vertex, u)
    );
}

export function triangleCircle(
    result: 'incircle' | 'circumcircle',
    r: number,
    obtuse: boolean,
    opening: readonly [number, number]
): Frame {
    // Both side lengths AC and BC are below AB, so the first bisector arcs meet the segment AB in its interior.
    const u = (r * opening[0]) / 3,
        h = r * (obtuse ? 0.65 : 1.2);
    const points: Points = {A: pt(-r, 0), B: pt(r, 0), C: pt(u, h)};
    const givenStrokes = [
        stroke('segment', 'AB', 'A', 'B'),
        stroke('segment', 'BC', 'B', 'C'),
        stroke('segment', 'CA', 'C', 'A')
    ];
    const steps: ConstructionStep[] = [];
    const given = {points, givenPoints: ['A', 'B', 'C'], givenStrokes, steps};
    if (result === 'circumcircle') {
        points.O = pt(0, (u * u + h * h - r * r) / (2 * h));
        perpendicularBisector(points, steps, 'A', 'B', 'D', 'E', 'k');
        perpendicularBisector(points, steps, 'B', 'C', 'F', 'G', 'm');
        const rim = circle('ω', 'O', 'O', 'A');
        steps.push(cross('k', 'm', ['O']), rim, ...['A', 'B', 'C'].map(v => stroke('segment', 'O' + v, 'O', v)));
        return {
            ...given,
            resultCircles: [rim],
            resultPoints: ['O'],
            resultStrokes: [],
            marks: [
                {
                    kind: 'equal-length',
                    segments: [
                        ['O', 'A'],
                        ['O', 'B'],
                        ['O', 'C']
                    ]
                }
            ]
        };
    }
    const a = length(points.B!, points.C!),
        b = length(points.A!, points.C!),
        c = 2 * r,
        perimeter = a + b + c;
    const ix = (-r * a + r * b + c * u) / perimeter,
        iy = (c * h) / perimeter;
    Object.assign(points, {I: pt(ix, iy), H: pt(ix, 0), J: pt(ix, -iy), K: pt(2 * ix + r, 0)});
    internalBisector(points, steps, 'A', 'E', 'U', 'k');
    internalBisector(points, steps, 'B', 'F', 'V', 'm');
    const rim = circle('ω', 'I', 'I', 'H');
    steps.push(
        cross('k', 'm', ['I']),
        stroke('line', 'd', 'A', 'B'),
        circle('s', 'I', 'I', 'A'),
        cross('s', 'd', ['A', 'K']),
        circle('t', 'A', 'A', 'I'),
        circle('w', 'K', 'A', 'I'),
        cross('t', 'w', ['I', 'J']),
        stroke('line', 'n', 'I', 'J'),
        cross('n', 'd', ['H']),
        rim
    );
    return {
        ...given,
        resultCircles: [rim],
        resultPoints: ['I', 'H'],
        resultStrokes: [stroke('segment', 'IH', 'I', 'H')],
        marks: [{kind: 'right-angle', corner: ['B', 'H', 'I']}]
    };
}

export function exteriorTangent(r: number, opening: readonly [number, number]): Frame {
    const distance = (2 + opening[0] / 2) * r,
        x = (r * r) / distance,
        y = Math.sqrt(r * r - x * x);
    const points: Points = {O: pt(0, 0), A: pt(0, r), P: pt(distance, 0), M: pt(distance / 2, 0), T: pt(x, y), U: pt(x, -y)};
    const givenCircles = [circle('Γ', 'O', 'O', 'A')];
    const steps: ConstructionStep[] = [stroke('segment', 'OP', 'O', 'P')];
    perpendicularBisector(points, steps, 'O', 'P', 'B', 'C', 'k');
    steps.push(
        cross('k', 'OP', ['M']),
        circle('s', 'M', 'M', 'O'),
        cross('s', 'Γ', ['T', 'U']),
        stroke('segment', 'OT', 'O', 'T')
    );
    return {
        points,
        givenPoints: ['O', 'A', 'P'],
        givenStrokes: [],
        givenCircles,
        steps,
        resultStrokes: [stroke('line', 'PT', 'P', 'T')],
        resultPoints: ['T'],
        marks: [{kind: 'right-angle', corner: ['O', 'T', 'P']}]
    };
}
