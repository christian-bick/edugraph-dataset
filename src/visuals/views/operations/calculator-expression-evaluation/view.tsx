import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {LogarithmicCalculatorEvaluation} from '../exponential-logarithm-tasks.tsx';
import {CalculatorExpressionEvaluationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(CalculatorExpressionEvaluationViewSchema, ({payload}: {payload: ViewRenderPayload<'calculator-expression-evaluation'>}) =>
    <LogarithmicCalculatorEvaluation data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'calculator-expression-evaluation'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
