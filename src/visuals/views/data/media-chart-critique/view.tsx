import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {BarBaselineComparisonCard, requireBarBaselineComparison} from '../bar-baseline-comparison.tsx';
import {MediaChartCritiqueViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'media-chart-critique';

export function MediaChartCritiqueCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = requireBarBaselineComparison(VIEW_ID, payload.problem.data);
    return <BarBaselineComparisonCard data={data} seed={payload.seed} solution={payload.isSolutionView} media />;
}

const MediaChartCritique = withConfig(MediaChartCritiqueViewSchema, MediaChartCritiqueCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<MediaChartCritique payload={payload} />);
    };
}
