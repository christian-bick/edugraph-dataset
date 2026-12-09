import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {FitFunctionTask} from '../bivariate-model-study.tsx';
import {FitFunctionToDataViewSchema, type FitFunctionToDataViewConfig as Config} from './spec.ts';
import '../../../../tailwind.css';

const id = 'fit-function-to-data';
const View = withConfig(FitFunctionToDataViewSchema, ({payload, config}: {payload: ViewRenderPayload<typeof id>; config: Config}) =>
    <FitFunctionTask data={payload.problem.data} answer={payload.isSolutionView} scatter={!!config.scatter}/>);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const node = document.getElementById('view');
    if (!node) return;
    root ??= createRoot(node);
    root.render(<View payload={payload}/>);
};
