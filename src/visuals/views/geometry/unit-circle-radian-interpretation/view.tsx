import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {UnitCircleRadianInterpretationTask} from '../unit-circle-tasks.tsx';
import {UnitCircleRadianInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'unit-circle-radian-interpretation'>;
const View = withConfig(UnitCircleRadianInterpretationViewSchema, ({payload}: {payload: Payload}) =>
    <UnitCircleRadianInterpretationTask data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
