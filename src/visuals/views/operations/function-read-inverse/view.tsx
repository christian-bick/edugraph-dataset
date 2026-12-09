import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {FunctionReadInverseTask} from '../inverse-function-tasks.tsx';
import {FunctionReadInverseViewSchema, type FunctionReadInverseViewConfig as Config} from './spec.ts';
import '../../../../tailwind.css';

const id = 'function-read-inverse';
const View = withConfig(FunctionReadInverseViewSchema, ({payload, config}: {payload: ViewRenderPayload<typeof id>; config: Config}) => {
    if (config.representation !== 'graph' && config.representation !== 'table') throw new ViewValidationError(id, 'Choose a graph or table.');
    return <FunctionReadInverseTask data={payload.problem.data} answer={payload.isSolutionView} representation={config.representation}/>;
});

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
