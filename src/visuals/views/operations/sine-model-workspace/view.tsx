import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSafeInteger} from '../../../../types/problem-guards/values.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {sineWorkspace, ContextualFunctionTool} from '../contextual-function-tool.tsx';
import {SineModelWorkspaceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'sine-model-workspace';
const View = withConfig(SineModelWorkspaceViewSchema, ({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) => {
    const {problem: {data}, seed, isSolutionView} = payload;
    if (!data || data.kind !== 'unshifted-sine-model'
        || ![data.amplitude, data.period].every(value => isSafeInteger(value) && value > 0)
        || (data.phase !== 'early-descent' && data.phase !== 'returning')) {
        throw new ViewValidationError(VIEW_ID, 'Expected one contextual function and an input in its model domain.');
    }
    return <ContextualFunctionTool key={`${seed}-${isSolutionView}`} workspace={sineWorkspace(data)} answer={isSolutionView} />;
});

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
