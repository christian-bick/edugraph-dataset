import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {AffineParameterDeterminationExercise} from '../affine-parameter-determination-exercise.tsx';
import {AffineParameterDeterminationFromPairsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'affine-parameter-determination-from-pairs';

export function AffineParameterDeterminationFromPairsCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    return <AffineParameterDeterminationExercise payload={payload} representation="pairs" />;
}

export const AffineParameterDeterminationFromPairs =
    withConfig(AffineParameterDeterminationFromPairsViewSchema, AffineParameterDeterminationFromPairsCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<AffineParameterDeterminationFromPairs payload={payload} />);
    };
}
