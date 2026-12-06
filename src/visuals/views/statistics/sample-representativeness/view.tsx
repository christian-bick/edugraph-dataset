import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isPopulationSamplingProblem} from '../../../../types/problem-guards/population-sampling.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {clubName, SamplingAnswer, SamplingCard, SamplingRoster} from '../population-sampling-presentation.tsx';
import {SampleRepresentativenessViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'sample-representativeness';

export function SampleRepresentativenessCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'roster', 'fullFrame', 'restrictedFrame']);
    if (!isPopulationSamplingProblem(data) || data.profile !== 'compare') {
        throw new ViewValidationError(VIEW_ID, 'Expected two contrasting selection frames for one population.');
    }

    const reversed = payload.seed % 2 !== 0;
    const fullPlan = reversed ? 'B' : 'A';
    const restrictedPlan = reversed ? 'A' : 'B';
    const plans = [{name: fullPlan, ids: data.fullFrame}, {name: restrictedPlan, ids: data.restrictedFrame}].sort((a, b) => a.name.localeCompare(b.name));
    return <SamplingCard title="Compare two sampling plans">
        <p className="mt-4">The {clubName(data.club)} wants to know what all members think about moving meetings to after school.
            The early bus leaves before the proposed meeting time.</p>
        <SamplingRoster club={data.club} roster={data.roster} />
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2" data-role="sampling-designs">
            {plans.map(({name, ids}) => <section key={name} className="rounded-lg border border-slate-300 bg-white p-3">
                <h2 className="font-semibold">Plan {name}</h2>
                <p className="mt-1 text-base">Shuffle the eligible ID slips and draw {data.size} slips without replacement.</p>
                <p className="mt-1 text-base">Eligible IDs: {ids.join(', ')}</p>
            </section>)}
        </div>
        <p className="mt-3">Which plan gives a better basis for describing the whole club’s support? Use the eligible IDs to explain why.</p>
        {payload.isSolutionView && <SamplingAnswer>
            <p><strong>Plan {fullPlan}</strong> gives every club member a chance to be included.</p>
            <p>Plan {restrictedPlan} leaves out the early-bus students. Their ability to stay after school differs, so excluding them could distort the conclusion about the whole club.</p>
        </SamplingAnswer>}
    </SamplingCard>;
}

export const SampleRepresentativeness = withConfig(SampleRepresentativenessViewSchema, SampleRepresentativenessCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (container) {
        root ??= createRoot(container);
        root.render(<SampleRepresentativeness payload={payload} />);
    }
};
