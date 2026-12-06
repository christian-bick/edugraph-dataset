import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {AngleEquationConfigurationsGenerator} from '../../../../generators/geometry/angle-equation-configurations/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {AngleEquationRelation} from '../../../../types/problems.ts';
import {nameOfMarkedAngle} from '../angle-equation-diagram.tsx';
import {AngleRelationEquationSolveCore} from './view.tsx';

function render(profile: AngleEquationRelation, isSolutionView: boolean) {
    setSeed(`angle-view-${profile}`);
    const data = new AngleEquationConfigurationsGenerator().generate({profile}).data;
    const payload: ViewRenderPayload<'angle-relation-equation-solve'> = {
        viewId: 'angle-relation-equation-solve', problem: {type: 'shape', data, labels: []}, targetLabels: [], seed: 1, isSolutionView
    };
    return {html: renderToStaticMarkup(<AngleRelationEquationSolveCore payload={payload} />), data};
}

describe('write and solve an equation for a marked angle', () => {
    it.each([
        ['supplementary', 3, 'measures add to 180°'],
        ['complementary', 3, 'measures add to 90°'],
        ['vertical', 4, 'Vertical angles have equal measures'],
        ['adjacent', 3, 'Add their measures']
    ] as const)('uses the specific %s diagram and reveals the equation only in solution', (profile, rays, rationale) => {
        const question = render(profile, false);
        const solution = render(profile, true);
        expect(question.html.match(/data-role="angle-equation-ray"/g)).toHaveLength(rays);
        expect(question.html.match(/data-role="angle-equation-given-expression"/g)).toHaveLength(2);
        expect(question.html).toContain(`∠${nameOfMarkedAngle(question.data.angles[question.data.target])}`);
        expect(question.html).not.toContain('data-role="angle-equation-model"');
        expect(question.html).not.toContain('data-role="angle-equation-answer"');
        expect(solution.html).toContain(rationale);
        expect(solution.html).toContain('data-role="angle-equation-model"');
        expect(solution.html).toContain('data-role="angle-equation-steps"');
        expect(solution.html).toContain('data-role="angle-equation-answer"');
        expect(solution.html).toContain(`= ${solution.data.angles[solution.data.target].degrees}°.`);
    });

    it('uses a right-angle square and supplies the whole measure in the general adjacent case', () => {
        expect(render('complementary', false).html).toContain('data-role="angle-equation-right-angle-mark"');
        expect(render('adjacent', false).html).toContain('data-role="angle-equation-given-whole"');
        expect(render('vertical', false).html).not.toContain('data-role="angle-equation-given-whole"');
        expect(render('supplementary', false).html).not.toContain('data-role="angle-equation-right-angle-mark"');
    });
});
