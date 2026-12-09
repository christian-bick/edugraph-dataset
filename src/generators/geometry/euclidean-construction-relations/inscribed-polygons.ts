import type {
    ConstructionKind,
    ConstructionPair,
    ConstructionPoint,
    ConstructionStep
} from '../../../types/euclidean-construction-problems.ts';
import {type Frame, pt, stroke, circle, cross, foldPoints, foldThrough} from './construction-steps.ts';

type Polygon = Extract<ConstructionKind, `inscribed-${string}`>;

/** Perpendicular bisectors of equal radii pick out chords separated by 60 degrees. */
export function inscribePolygon(result: Polygon, paper: boolean, r: number): Frame {
    const square = result === 'inscribed-square';
    const opposite = square ? 'C' : 'D';
    const h = (Math.sqrt(3) * r) / 2;
    const points: Record<string, ConstructionPoint> = {O: pt(0, 0), A: pt(r, 0), [opposite]: pt(-r, 0)};
    const steps: ConstructionStep[] = [
        paper ? foldThrough('d', 'O', 'A') : stroke('line', 'd', 'O', 'A'),
        cross('d', 'Γ', ['A', opposite])
    ];
    let vertices: string[];
    if (square) {
        Object.assign(points, {B: pt(0, r), D: pt(0, -r)});
        if (paper) steps.push(foldPoints('k', ['B', 'D'], 'A', 'C'));
        else {
            Object.assign(points, {U: pt(0, 2 * h), V: pt(0, -2 * h)});
            steps.push(
                circle('c₁', 'A', 'A', 'C'),
                circle('c₂', 'C', 'A', 'C'),
                cross('c₁', 'c₂', ['U', 'V']),
                stroke('line', 'k', 'U', 'V')
            );
        }
        steps.push(cross('k', 'Γ', ['B', 'D']));
        vertices = ['A', 'B', 'C', 'D'];
    } else {
        Object.assign(points, {C: pt(-r / 2, h), E: pt(-r / 2, -h)});
        if (result === 'inscribed-hexagon') {
            Object.assign(points, {B: pt(r / 2, h), F: pt(r / 2, -h)});
            steps.push(
                paper ? foldPoints('k', ['B', 'F'], 'A', 'O') : circle('k', 'A', 'O', 'A'),
                cross('k', 'Γ', ['B', 'F'])
            );
        }
        steps.push(paper ? foldPoints('m', ['C', 'E'], 'D', 'O') : circle('m', 'D', 'O', 'A'), cross('m', 'Γ', ['C', 'E']));
        vertices = result === 'inscribed-hexagon' ? ['A', 'B', 'C', 'D', 'E', 'F'] : ['A', 'C', 'E'];
    }
    const edges: ConstructionPair[] = vertices.map((v, i) => [v, vertices[(i + 1) % vertices.length]!]);
    return {
        points,
        givenPoints: ['O', 'A'],
        givenStrokes: [],
        givenCircles: [circle('Γ', 'O', 'O', 'A')],
        steps,
        resultStrokes: edges.map(([a, b]) => stroke('segment', a + b, a, b)),
        resultPoints: vertices,
        marks: [{kind: 'equal-length', segments: edges}]
    };
}
