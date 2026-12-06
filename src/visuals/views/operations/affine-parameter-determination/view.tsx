import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {AffineParameterDeterminationExercise} from '../affine-parameter-determination-exercise.tsx';
import {AffineParameterDeterminationViewSchema, type AffineParameterDeterminationViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'affine-parameter-determination';

export function AffineParameterDeterminationCore({config, payload}: {
    config: AffineParameterDeterminationViewConfig; payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    if (!config.representation) throw new ViewValidationError(VIEW_ID, 'Expected a table, graph, or verbal description.');
    return <AffineParameterDeterminationExercise payload={payload} representation={config.representation} />;
}

export const AffineParameterDetermination = withConfig(AffineParameterDeterminationViewSchema, AffineParameterDeterminationCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<AffineParameterDetermination payload={payload} />);
    };
}
