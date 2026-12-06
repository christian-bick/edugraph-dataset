import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ScientificMeasurementTask} from '../scientific-notation-exercises.tsx';
import {ScientificMeasurementUnitSelectionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(ScientificMeasurementUnitSelectionViewSchema, ({payload}: {
    payload: ViewRenderPayload<'scientific-measurement-unit-selection'>;
}) => <ScientificMeasurementTask data={payload.problem.data} answer={payload.isSolutionView}/>);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'scientific-measurement-unit-selection'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
