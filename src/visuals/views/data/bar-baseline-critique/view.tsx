import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {BarBaselineComparisonCard, requireBarBaselineComparison} from '../bar-baseline-comparison.tsx';
import {BarBaselineCritiqueViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'bar-baseline-critique';

export function BarBaselineCritiqueCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = requireBarBaselineComparison(VIEW_ID, payload.problem.data);
    return <BarBaselineComparisonCard data={data} seed={payload.seed} solution={payload.isSolutionView} media={false} />;
}

const BarBaselineCritique = withConfig(BarBaselineCritiqueViewSchema, BarBaselineCritiqueCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<BarBaselineCritique payload={payload} />);
    };
}
