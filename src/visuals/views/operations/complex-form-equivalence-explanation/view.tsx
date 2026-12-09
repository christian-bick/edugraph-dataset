import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ComplexFormExplanation} from '../complex-plane-tasks.tsx';
import {ComplexFormEquivalenceExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'complex-form-equivalence-explanation';
const View = withConfig(ComplexFormEquivalenceExplanationViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) => {
    validateProblemData(id, payload.problem.data, ['profile', 'polar']);
    return <ComplexFormExplanation data={payload.problem.data} answer={payload.isSolutionView}/>;
});
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const node = document.getElementById('view');
    if (!node) return;
    root ??= createRoot(node);
    root.render(<View payload={payload}/>);
};
