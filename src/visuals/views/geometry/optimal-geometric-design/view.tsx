import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {GeometricDesignTask} from '../geometric-design-tasks.tsx';
import {OptimalGeometricDesignViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'optimal-geometric-design'>;
const View = withConfig(OptimalGeometricDesignViewSchema, ({payload}: {payload: Payload}) =>
    <GeometricDesignTask data={payload.problem.data} answer={payload.isSolutionView} optimize />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
