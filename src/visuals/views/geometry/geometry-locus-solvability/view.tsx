import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isLocusIntersectionConstraintsProblem} from '../../../../types/problem-guards/locus-intersection-constraints.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {LocusSolvabilityTask} from '../locus-solvability-task.tsx';
import {GeometryLocusSolvabilityViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'geometry-locus-solvability';
export function GeometryLocusSolvabilityCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isLocusIntersectionConstraintsProblem(data)) throw new ViewValidationError(id, 'Expected valid loci, radius bounds and intersection cases.');
    return <LocusSolvabilityTask data={data} solved={payload.isSolutionView}
        key={`${payload.seed}/${payload.isSolutionView}/${data.arrangement}/${data.distance}/${data.tangentRadii.join(',')}/${data.initialRadius}`} />;
}
export const GeometryLocusSolvability = withConfig(GeometryLocusSolvabilityViewSchema, GeometryLocusSolvabilityCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<GeometryLocusSolvability payload={payload} />);
};
