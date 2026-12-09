import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ComplexSegmentCalculation} from '../complex-plane-tasks.tsx';
import {ComplexPlaneSegmentCalculationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'complex-plane-segment-calculation';
const View = withConfig(ComplexPlaneSegmentCalculationViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) => {
    validateProblemData(id, payload.problem.data, ['quantity', 'start', 'end', 'difference', 'distanceSquared', 'distance', 'midpoint']);
    return <ComplexSegmentCalculation data={payload.problem.data} answer={payload.isSolutionView}/>;
});
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const node = document.getElementById('view');
    if (!node) return;
    root ??= createRoot(node);
    root.render(<View payload={payload}/>);
};
