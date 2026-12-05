import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isPopulationSamplingProblem} from '../../../../types/problem-guards/population-sampling.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {clubName, SamplingAnswer, SamplingCard, SamplingObservationTable, SamplingRoster} from '../population-sampling-presentation.tsx';
import {SamplePopulationExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'sample-population-explanation';

export function SamplePopulationExplanationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'roster', 'observations', 'finding']);
    if (!isPopulationSamplingProblem(data) || data.profile !== 'explain') {
        throw new ViewValidationError(VIEW_ID, 'Expected one observed subset and its finding for a named population.');
    }

    return <SamplingCard title="What can the sample tell us?">
        <p className="mt-4">The {clubName(data.club)} is considering moving its meetings to after school. The table shows the responses collected from a sample of students.</p>
        <SamplingRoster club={data.club} roster={data.roster} />
        <SamplingObservationTable records={data.observations} kind="proportion" />
        <p className="mt-3" data-role="sampling-given-finding">In the sample, {data.finding.total} out of {data.finding.count} students supported the change.</p>
        <p className="mt-2">What does this finding tell you directly? What might it suggest about all students in the club?</p>
        {payload.isSolutionView && <SamplingAnswer>
            <p><strong>Observed sample.</strong> The {data.finding.count} students who answered gave {data.finding.total} yes responses.</p>
            <p><strong>Whole {clubName(data.club)}.</strong> If these students represent the club well, about {data.finding.total} in {data.finding.count}
                club members might support the change. Responses from the other students could change the whole-club proportion.</p>
        </SamplingAnswer>}
    </SamplingCard>;
}

export const SamplePopulationExplanation = withConfig(SamplePopulationExplanationViewSchema, SamplePopulationExplanationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (container) {
        root ??= createRoot(container);
        root.render(<SamplePopulationExplanation payload={payload} />);
    }
};
