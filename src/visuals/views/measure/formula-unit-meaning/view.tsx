import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {FormulaUnitMeaning} from '../dimensioned-quantity-exercises.tsx';
import {FormulaUnitMeaningViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(FormulaUnitMeaningViewSchema, ({payload}: {payload: ViewRenderPayload<'formula-unit-meaning'>}) =>
    <FormulaUnitMeaning data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'formula-unit-meaning'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
