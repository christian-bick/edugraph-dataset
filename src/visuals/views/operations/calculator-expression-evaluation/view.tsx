import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {LogarithmicCalculatorEvaluation} from '../exponential-logarithm-tasks.tsx';
import {TrigonometricCalculatorTask} from '../trigonometric-model-tasks.tsx';
import {CalculatorExpressionEvaluationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

export function CalculatorExpressionEvaluationCore({payload}: {payload: ViewRenderPayload<'calculator-expression-evaluation'>}) {
    const {data} = payload.problem;
    return 'kind' in data ? <TrigonometricCalculatorTask data={data} answer={payload.isSolutionView}/>
        : <LogarithmicCalculatorEvaluation data={data} answer={payload.isSolutionView}/>;
}
const View = withConfig(CalculatorExpressionEvaluationViewSchema, CalculatorExpressionEvaluationCore);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'calculator-expression-evaluation'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
