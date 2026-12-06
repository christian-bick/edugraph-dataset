import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isPopulationSamplingProblem} from '../../../../types/problem-guards/population-sampling.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {SamplingAnswer, SamplingCard, SamplingRoster, UniformRosterRule} from '../population-sampling-presentation.tsx';
import {RandomSamplingExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'random-sampling-explanation';

export function RandomSamplingExplanationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'roster', 'possibleDraw']);
    if (!isPopulationSamplingProblem(data) || data.profile !== 'random') {
        throw new ViewValidationError(VIEW_ID, 'Expected a complete roster and a possible same-group random sample.');
    }

    return <SamplingCard title="Explain the random draw">
        <SamplingRoster club={data.club} roster={data.roster} />
        <div className="mt-4"><UniformRosterRule size={data.size} /></div>
        <p className="mt-3">Why does this method give every group of {data.size} students the same chance?
            Could a single fair draw still choose students who all take the early bus?</p>
        {payload.isSolutionView && <SamplingAnswer>
            <p>Each ID is equally likely at the start. After an ID is selected it cannot be selected again. Each remaining ID is equally likely to be the next one accepted.</p>
            <p>Every set of {data.size} IDs can be selected in the same number of draw orders, so every set has the same chance.
                The procedure gives no transportation group an advantage.</p>
            <p data-role="sampling-possible-imbalance">One possible draw is {data.possibleDraw.join(', ')}.
                All of those students take the early bus, so a fair procedure can still give an unbalanced sample.</p>
        </SamplingAnswer>}
    </SamplingCard>;
}

export const RandomSamplingExplanation = withConfig(RandomSamplingExplanationViewSchema, RandomSamplingExplanationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (container) {
        root ??= createRoot(container);
        root.render(<RandomSamplingExplanation payload={payload} />);
    }
};
