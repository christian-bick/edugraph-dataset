import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {CurvedSolidVolumeView} from '../curved-solid-volume-view.tsx';
import {CurvedSolidVolumeFormulaRecallViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(CurvedSolidVolumeFormulaRecallViewSchema, ({payload}: {payload: ViewRenderPayload<'curved-solid-volume-formula-recall'>}) =>
    <CurvedSolidVolumeView data={payload.problem.data} mode="recall" answer={payload.isSolutionView}/>
);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'curved-solid-volume-formula-recall'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
