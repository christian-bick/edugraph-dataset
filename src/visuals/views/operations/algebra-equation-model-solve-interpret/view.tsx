import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ContextualEquationTask} from '../algebra-contextual-relation-tasks.tsx';
import {AlgebraEquationModelSolveInterpretViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'algebra-equation-model-solve-interpret'>;
const View = withConfig(AlgebraEquationModelSolveInterpretViewSchema, ({payload}: {payload: Payload}) =>
    <ContextualEquationTask data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
