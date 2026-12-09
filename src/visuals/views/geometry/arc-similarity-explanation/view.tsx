import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ArcSimilarityExplanation} from '../arc-sector-tasks.tsx';
import {ArcSimilarityExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(ArcSimilarityExplanationViewSchema, ({payload}: {payload: ViewRenderPayload<'arc-similarity-explanation'>}) =>
    <ArcSimilarityExplanation data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'arc-similarity-explanation'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
