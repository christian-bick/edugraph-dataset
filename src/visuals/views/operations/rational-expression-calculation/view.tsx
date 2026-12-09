import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {RationalExpressionCalculation} from '../rational-expression-work.tsx';
import {RationalExpressionCalculationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(RationalExpressionCalculationViewSchema, ({payload}: {payload: ViewRenderPayload<'rational-expression-calculation'>}) =>
    <RationalExpressionCalculation data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'rational-expression-calculation'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
