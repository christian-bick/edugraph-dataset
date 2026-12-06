import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isChanceProcessProblem} from '../../../../types/problem-guards/chance-process.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {EqualSectorSpinner} from '../chance-model-view.tsx';
import {LikelihoodCard, probabilityText} from '../event-likelihood-view.tsx';
import {UniformModelConstructionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'uniform-model-construction';

export function UniformModelConstructionCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'experiment', 'uniformMass', 'totalProbability']);
    if (!isChanceProcessProblem(data) || data.profile !== 'construct-uniform-model') {
        throw new ViewValidationError(VIEW_ID, 'Expected a complete spinner with a verified uniform assignment.');
    }
    const mass = probabilityText(data.uniformMass);
    return <LikelihoodCard title="Build a uniform probability model" experiment={data.experiment}>
        <p>Every section of this spinner has the same size.</p>
        <div className="flex flex-wrap items-center gap-5">
            <EqualSectorSpinner experiment={data.experiment} />
            {payload.isSolutionView && <dl className="grid grow grid-cols-2 gap-1 rounded-xl bg-emerald-50 p-4" data-role="uniform-assignment">
                {data.experiment.outcomes.map(outcome => <div key={outcome.id} className="contents">
                    <dt>{outcome.label}</dt><dd className="text-right font-mono">{probabilityText(outcome.probability)}</dd>
                </div>)}
            </dl>}
        </div>
        {payload.isSolutionView ? <p data-role="uniform-total-check">The {data.experiment.outcomes.length} sections are equally likely,
            so each has probability {mass}. The probabilities total {data.experiment.outcomes.length} × {mass} = {probabilityText(data.totalProbability)}.</p>
            : <p>Assign a probability to each color. Show that your probabilities add up to 1.</p>}
    </LikelihoodCard>;
}

export const UniformModelConstruction = withConfig(UniformModelConstructionViewSchema, UniformModelConstructionCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<UniformModelConstruction payload={payload} />);
    };
}
