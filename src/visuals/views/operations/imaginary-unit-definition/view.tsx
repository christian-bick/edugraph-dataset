import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ImaginaryUnitDefinitionTask} from '../complex-number-tasks.tsx';
import {ImaginaryUnitDefinitionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'imaginary-unit-definition';
const View = withConfig(ImaginaryUnitDefinitionViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) =>
    <ImaginaryUnitDefinitionTask data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
