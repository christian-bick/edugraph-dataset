import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {SolidVolumeTask} from '../solid-volume-argument-tasks.tsx';
import {SolidVolumeFormulaDerivationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'solid-volume-formula-derivation'>;
const View = withConfig(SolidVolumeFormulaDerivationViewSchema, ({payload}: {payload: Payload}) =>
    <SolidVolumeTask data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
