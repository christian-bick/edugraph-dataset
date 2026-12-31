import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSolidModelPartsProblem} from '../../../../types/problem-guards/solid-model-parts.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {SolidModelView} from '../solid-model-view.tsx';
import {type ShapeBuildSolidModelViewConfig, ShapeBuildSolidModelViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'shape-build-solid-model';

interface CoreProps {
    config: ShapeBuildSolidModelViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}

export function ShapeBuildSolidModelCore({config, payload}: CoreProps) {
    const data = payload.problem.data;
    const {medium} = config;
    const cubeMedium = medium === 'physical-cubes' || medium === 'virtual-cubes';
    if (!isSolidModelPartsProblem(data) || !medium || cubeMedium !== (data.construction === 'filled')) {
        throw new ViewValidationError(VIEW_ID, 'The supplied parts and medium must assemble this complete solid.');
    }
    return <SolidModelView data={data} medium={medium} isSolutionView={payload.isSolutionView} seed={payload.seed} />;
}

export const ShapeBuildSolidModel = withConfig(ShapeBuildSolidModelViewSchema, ShapeBuildSolidModelCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ShapeBuildSolidModel payload={payload} />);
    };
}
