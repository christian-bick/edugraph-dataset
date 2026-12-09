import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {PyramidVolumeTask} from '../pyramid-volume-view.tsx';
import {PyramidVolumeInversionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'pyramid-volume-inversion'>;
const View = withConfig(PyramidVolumeInversionViewSchema, ({payload}: {payload: Payload}) =>
    <PyramidVolumeTask data={payload.problem.data} answer={payload.isSolutionView} inverse />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
