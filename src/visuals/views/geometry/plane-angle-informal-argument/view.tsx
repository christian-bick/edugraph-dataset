import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {PlaneAngleArgument} from '../plane-angle-argument.tsx';
import {PlaneAngleInformalArgumentViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(PlaneAngleInformalArgumentViewSchema, ({payload}: {payload: ViewRenderPayload<'plane-angle-informal-argument'>}) =>
    <PlaneAngleArgument data={payload.problem.data} answer={payload.isSolutionView}/>
);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'plane-angle-informal-argument'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
