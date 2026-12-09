import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {CoordinateSegmentDivision} from '../coordinate-measure-tasks.tsx';
import {CoordinateSegmentDivisionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(CoordinateSegmentDivisionViewSchema, ({payload}: {payload: ViewRenderPayload<'coordinate-segment-division'>}) =>
    <CoordinateSegmentDivision data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'coordinate-segment-division'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
