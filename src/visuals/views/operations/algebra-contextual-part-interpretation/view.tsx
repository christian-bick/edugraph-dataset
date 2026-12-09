import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ContextualExpressionPart} from '../contextual-expression-part.tsx';
import {AlgebraContextualPartInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'algebra-contextual-part-interpretation'>;
const View = withConfig(AlgebraContextualPartInterpretationViewSchema, ({payload}: {payload: Payload}) =>
    <ContextualExpressionPart data={payload.problem.data} answer={payload.isSolutionView}/>);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
