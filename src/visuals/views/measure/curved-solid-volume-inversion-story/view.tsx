import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {CurvedSolidVolumeView} from '../curved-solid-volume-view.tsx';
import {CurvedSolidVolumeInversionStoryViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(CurvedSolidVolumeInversionStoryViewSchema, ({payload}: {payload: ViewRenderPayload<'curved-solid-volume-inversion-story'>}) =>
    <CurvedSolidVolumeView data={payload.problem.data} mode="inversion" answer={payload.isSolutionView} story/>
);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'curved-solid-volume-inversion-story'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
