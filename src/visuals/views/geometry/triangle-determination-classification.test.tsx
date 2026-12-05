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

it('derives the missing angle for AAS while ASA and SAS use the included measure directly', () => {
    const sas = render('sas', [{kind: 'sas', ab: 5, ac: 5, angleA: 90, solutionCount: 1}], true);
    const asa = render('asa', [{kind: 'asa', bc: 8, angleB: 45, angleC: 45, solutionCount: 1}], true);
    const aas = [{kind: 'aas', ab: 5, angleB: 45, angleC: 45, angleA: 90, solutionCount: 1}] as const;
    expect(sas).toContain('side–angle–side');
    expect(asa).toContain('BC is the side between ∠B and ∠C');
    expect(render('aas', aas, false)).not.toContain('∠A = 90°');
    expect(render('aas', aas, true)).toContain('∠A = 180° − 45° − 45° = 90°.');
    expect(render('aas', aas, true)).toContain('AB is between ∠A and ∠B');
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
