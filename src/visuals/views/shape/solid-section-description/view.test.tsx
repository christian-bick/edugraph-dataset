import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {SolidPlaneSectionsGenerator} from '../../../../generators/geometry/solid-plane-sections/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {SectionOrientation, SectionSolid, SolidPlaneSectionProblem} from '../../../../types/problems.ts';
import {SolidSectionDescriptionCore} from './view.tsx';

function example(solid: SectionSolid, orientation: SectionOrientation): SolidPlaneSectionProblem {
    const generator = new SolidPlaneSectionsGenerator();
    for (let seed = 0; seed < 25; seed++) {
        setSeed(`solid-view-${solid}-${orientation}-${seed}`);
        const {data} = generator.generate({solid});
        if (data.orientation === orientation) return data;
    }
    throw new Error('No matching section fixture.');
}

function render(data: SolidPlaneSectionProblem, isSolutionView: boolean): string {
    const payload: ViewRenderPayload<'solid-section-description'> = {
        viewId: 'solid-section-description', problem: {type: 'shape', data, labels: []}, targetLabels: [], seed: 1, isSolutionView
    };
    return renderToStaticMarkup(<SolidSectionDescriptionCore payload={payload} />);
}

describe('section description', () => {
    it.each([
        ['rectangular-prism', 'horizontal', 'rectangle', 4],
        ['rectangular-prism', 'slanted', 'triangle', 3],
        ['rectangular-pyramid', 'vertical', 'trapezoid', 4]
    ] as const)('shows a plane for the %s %s slice and reveals its section only in solution', (solid, orientation, shape, points) => {
        const data = example(solid, orientation);
        const question = render(data, false);
        const solution = render(data, true);
        expect(question).toContain('data-role="solid-cutting-sheet"');
        expect(question).not.toContain('data-role="solid-section-boundary"');
        expect(question).not.toContain('data-role="solid-section-face-on"');
        expect(question).not.toContain(`The section is a ${shape}`);
        expect(solution).toContain('data-role="solid-section-boundary"');
        expect(solution).toContain('data-role="solid-section-face-on"');
        expect(solution.match(/data-role="solid-section-crossing"/g)).toHaveLength(points);
        expect(solution).toContain(`The section is a ${shape}.`);
    });
});
