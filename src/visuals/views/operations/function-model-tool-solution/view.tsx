import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSafeInteger} from '../../../../types/problem-guards/values.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {contextWorkspace, ContextualFunctionTool} from '../contextual-function-tool.tsx';
import {FunctionModelToolSolutionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'function-model-tool-solution';
const View = withConfig(FunctionModelToolSolutionViewSchema, ({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) => {
    const {problem: {data}, seed, isSolutionView} = payload;
    if (!data || data.kind !== 'contextual-function-workspace'
        || !['linear', 'quadratic', 'exponential'].includes(data.family)
        || ![data.coefficient, data.other, data.maxInput, data.requestedInput].every(value => isSafeInteger(value) && value > 0)
        || data.requestedInput >= data.maxInput) {
        throw new ViewValidationError(VIEW_ID, 'Expected one contextual function and an input in its model domain.');
    }
    return <ContextualFunctionTool key={`${seed}-${isSolutionView}`} workspace={contextWorkspace(data)} answer={isSolutionView} />;
});

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
