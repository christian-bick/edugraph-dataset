import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isContrastingRandomVariablesProblem} from '../../../../types/problem-guards/contrasting-random-variables.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ClassifyRandomVariablesTask} from '../contrasting-random-variable-task.tsx';
import {ClassifyRandomVariablesViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'classify-random-variables';
export function ClassifyRandomVariablesCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isContrastingRandomVariablesProblem(data)) throw new ViewValidationError(id, 'The statistical settings and exact mathematical evidence must agree.');
    return <ClassifyRandomVariablesTask data={data} solved={payload.isSolutionView} continuousFirst={payload.seed % 2 !== 0} />;
}
export const ClassifyRandomVariables = withConfig(ClassifyRandomVariablesViewSchema, ClassifyRandomVariablesCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<ClassifyRandomVariables payload={payload} />);
};
