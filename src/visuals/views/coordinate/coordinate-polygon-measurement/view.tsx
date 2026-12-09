import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {CoordinatePolygonMeasurement} from '../coordinate-measure-tasks.tsx';
import {CoordinatePolygonMeasurementViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(CoordinatePolygonMeasurementViewSchema, ({payload}: {payload: ViewRenderPayload<'coordinate-polygon-measurement'>}) =>
    <CoordinatePolygonMeasurement data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'coordinate-polygon-measurement'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
