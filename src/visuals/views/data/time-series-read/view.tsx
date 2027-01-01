import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {DatedSeries} from '../dated-series.tsx';
import {TimeSeriesReadViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'time-series-read';
const View = withConfig(TimeSeriesReadViewSchema, ({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) =>
    <DatedSeries data={payload.problem.data} viewId={VIEW_ID} reading={true} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
