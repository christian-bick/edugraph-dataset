import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ScientificCalculatorTask} from '../scientific-notation-exercises.tsx';
import {ScientificCalculatorInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(ScientificCalculatorInterpretationViewSchema, ({payload}: {
    payload: ViewRenderPayload<'scientific-calculator-interpretation'>;
}) => <ScientificCalculatorTask data={payload.problem.data} answer={payload.isSolutionView}/>);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'scientific-calculator-interpretation'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
