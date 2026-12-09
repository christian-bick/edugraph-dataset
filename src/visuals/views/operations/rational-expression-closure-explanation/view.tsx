import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {RationalExpressionClosure} from '../rational-expression-work.tsx';
import {RationalExpressionClosureExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(RationalExpressionClosureExplanationViewSchema, ({payload}: {payload: ViewRenderPayload<'rational-expression-closure-explanation'>}) =>
    <RationalExpressionClosure data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'rational-expression-closure-explanation'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
