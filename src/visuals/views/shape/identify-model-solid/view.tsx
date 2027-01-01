import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isDimensionedSolidModelProblem} from '../../../../types/problem-guards/dimensioned-solid-model.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {modelBaseNames, modelFaces, modelName, modelPoints, SpecifiedSolidScene} from '../specified-solid-figures.tsx';
import {IdentifyModelSolidViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'identify-model-solid';
export function IdentifyModelSolidCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isDimensionedSolidModelProblem(data)) throw new ViewValidationError(id, 'Expected a solid with identifiable vertex cycles and bases.');
    const solved = payload.isSolutionView;
    const [base, upper] = modelBaseNames(data);
    return <ExerciseCard title="Identify the solid model">
        <p>Name the solid and use its corner labels to identify its base or bases in the shown orientation.</p>
        <SpecifiedSolidScene points={modelPoints(data)} faces={modelFaces(data)} targetEdges={data.solid.edges}
            baseIds={solved ? data.baseFaceIds : []} />
        {solved && <WorkedAnswer>
            <p data-role="identified-model-kind">The model is a <strong>{modelName(data)}</strong>.</p>
            {data.elevation.kind === 'apex'
                ? <p>The blue outline marks base <strong>{base}</strong>. Its side faces meet at apex {data.elevation.vertexId}.</p>
                : <p>The blue outlines mark bases <strong>{base}</strong> and <strong>{upper}</strong>. The bases are congruent and parallel.</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}
export const IdentifyModelSolid = withConfig(IdentifyModelSolidViewSchema, IdentifyModelSolidCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<IdentifyModelSolid payload={payload} />);
};
