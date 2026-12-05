import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSolidPlaneSectionProblem} from '../../../../types/problem-guards/solid-plane-section.ts';
import type {SectionShape} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {IsolatedSectionDiagram, SolidSliceDiagram} from '../solid-section-diagram.tsx';
import {SolidSectionDescriptionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'solid-section-description';
const characteristics: Record<SectionShape, string> = {
    triangle: 'The boundary has three sides.',
    rectangle: 'There are four sides and four right angles.',
    trapezoid: 'There are four sides with one pair of opposite sides parallel.'
};

export function SolidSectionDescriptionCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'solid', 'geometry', 'plane', 'sheet', 'section']);
    if (!isSolidPlaneSectionProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one exact plane slice and the verified boundary of its section.');
    }

    const solid = data.solid === 'rectangular-prism' ? 'right rectangular prism' : 'right rectangular pyramid';
    const {isSolutionView} = payload;
    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Describe the plane section</h1>
        <p className="mt-4">The shaded plane slices a {solid}. Describe the two-dimensional figure where the plane passes through the solid.</p>
        <section className="mt-4 rounded-lg border border-slate-300 bg-white p-3 text-center">
            <p className="inline-flex items-center gap-2 text-base"><span className="size-4 rounded-sm border border-amber-700 bg-amber-200" />
                Cutting plane</p>
            <SolidSliceDiagram data={data} reveal={isSolutionView} />
        </section>
        {isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4" data-role="solid-section-solution">
            <p>The plane crosses {data.section.crossings.length} edges. Join the crossing points that share a face to trace the section.</p>
            <p className="font-semibold">The section is a {data.section.shape}. {characteristics[data.section.shape]}</p>
            <div className="flex flex-col items-center"><p className="text-base">Section viewed face-on</p><IsolatedSectionDiagram data={data} /></div>
        </section>}
    </main>;
}

export const SolidSectionDescription = withConfig(SolidSectionDescriptionViewSchema, SolidSectionDescriptionCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<SolidSectionDescription payload={payload} />);
        }
    };
}
