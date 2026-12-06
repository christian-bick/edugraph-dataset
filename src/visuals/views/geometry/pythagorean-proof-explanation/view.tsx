import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {PythagoreanProof} from '../pythagorean-proof.tsx';
import {PythagoreanProofExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(PythagoreanProofExplanationViewSchema, ({payload}: {payload: ViewRenderPayload<'pythagorean-proof-explanation'>}) =>
    <PythagoreanProof data={payload.problem.data} answer={payload.isSolutionView}/>
);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'pythagorean-proof-explanation'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
