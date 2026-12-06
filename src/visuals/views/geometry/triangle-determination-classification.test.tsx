import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {angleTriple, sideTriple, ssaCase} from '../../../generators/geometry/triangle-determination-geometry/triangle-classification.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {ConstrainedTriangleClassificationProblem} from '../../../types/problems.ts';
import {TriangleDeterminationClassificationCore} from './triangle-determination-classification/view.tsx';

function render(criterion: ConstrainedTriangleClassificationProblem['criterion'],
    cases: ConstrainedTriangleClassificationProblem['cases'], solved: boolean): string {
    const data: ConstrainedTriangleClassificationProblem = {kind: 'constrained-figure', profile: 'triangle-classification', criterion, cases};
    const payload: ViewRenderPayload<'triangle-determination-classification'> = {
        viewId: 'triangle-determination-classification', isSolutionView: solved, seed: 1, targetLabels: [],
        problem: {type: 'shape', data, labels: []}
    };
    return renderToStaticMarkup(<TriangleDeterminationClassificationCore payload={payload} />);
}

it('gives both SSS triples with corresponding side names and solves degenerate and closing cases separately', () => {
    const cases = [sideTriple([3, 4, 7]), sideTriple([3, 4, 5])] as const;
    const question = render('sss', cases, false), solution = render('sss', cases, true);
    expect(question).toContain('AB = 3 units');
    expect(question).toContain('AC = 4 units');
    expect(question).toContain('BC = 7 units');
    expect(question).toContain('BC = 5 units');
    expect(question).toContain('move, turn, or flip');
    expect(question).not.toContain('triangle-solution-count');
    expect(question).not.toContain('triangle-witness');
    expect(solution).toContain('The sides can meet only on a straight line');
    expect(solution).toContain('side–side–side rule');
    expect(solution.match(/data-role="triangle-witness"/g)).toHaveLength(1);
    expect(solution).toContain('open-side-chain');
});

it('checks the angle sum and uses different scaled witnesses only when AAA can be realized', () => {
    const feasible = [angleTriple([60, 60, 60], [5, 10])] as const;
    const impossible = [angleTriple([40, 50, 80], null)] as const;
    const q = render('aaa', feasible, false), s = render('aaa', feasible, true), bad = render('aaa', impossible, true);
    expect(q).toContain('∠C = 60°');
    expect(q).not.toContain('noncongruent-witnesses');
    expect(s).toContain('Infinitely many noncongruent triangles');
    expect(s).toContain('60° + 60° + 60° = 180°');
    expect(s.match(/data-role="triangle-witness"/g)).toHaveLength(2);
    const polygons = [...s.matchAll(/<polygon points="([^"]+)"/g)].map(match => match[1]);
    expect(new Set(polygons).size).toBe(2);
    expect(bad).toContain('40° + 50° + 80° = 170°');
    expect(bad).not.toContain('triangle-witness');
});

function witnessAngles(html: string): number[] {
    const points = html.match(/<polygon points="([^"]+)"/)?.[1];
    if (!points) throw new Error('Missing triangle witness polygon');
    const vertices = points.split(' ').map(point => point.split(',').map(Number) as [number, number]);
    return vertices.map(([x, y], i) => {
        const [x1, y1] = vertices[(i + 1) % 3]!, [x2, y2] = vertices[(i + 2) % 3]!;
        const first = [x1 - x, y1 - y] as const, second = [x2 - x, y2 - y] as const;
        const cosine = (first[0] * second[0] + first[1] * second[1]) / (Math.hypot(...first) * Math.hypot(...second));
        return Math.acos(cosine) * 180 / Math.PI;
    });
}

it('draws the measured angles and derives the missing AAS angle only in the solution', () => {
    const sas = render('sas', [{kind: 'sas', ab: 5, ac: 7, angleA: 110, solutionCount: 1}], true);
    const asa = render('asa', [{kind: 'asa', bc: 8, angleB: 45, angleC: 70, solutionCount: 1}], true);
    const aas = [{kind: 'aas', ab: 5, angleB: 35, angleC: 65, angleA: 80, solutionCount: 1}] as const;
    const aasSolution = render('aas', aas, true);
    expect(sas).toContain('side–angle–side');
    expect(asa).toContain('BC is the side between ∠B and ∠C');
    expect(render('aas', aas, false)).not.toContain('∠A = 80°');
    expect(aasSolution).toContain('∠A = 180° − 35° − 65° = 80°.');
    expect(aasSolution).toContain('AB is between ∠A and ∠B');
    expect(witnessAngles(sas)[0]).toBeCloseTo(110);
    expect(witnessAngles(asa).map(Math.round)).toEqual([65, 45, 70]);
    expect(witnessAngles(aasSolution).map(Math.round)).toEqual([80, 35, 65]);
});

it.each([[4, 0, null], [5, 1, null], [7, 2, null], [10, 1, 'origin'], [11, 1, 'behind-ray']] as const)
('reserves the SSA arc and exactly %i-radius case intersections for the solution', (radius, count, excluded) => {
    const example = [ssaCase(10, radius)] as const;
    const question = render('ssa', example, false), solution = render('ssa', example, true);
    expect(question).toContain('∠A = 30°');
    expect(question).toContain(`BC = ${radius} units`);
    expect(question).not.toContain('ssa-intersections');
    expect(solution).toContain('ssa-intersections');
    expect([...solution.matchAll(/data-admissible-intersection=/g)]).toHaveLength(count);
    if (excluded) expect(solution).toContain(`data-excluded-intersection="${excluded}"`);
    else expect(solution).not.toContain('data-excluded-intersection');
});
