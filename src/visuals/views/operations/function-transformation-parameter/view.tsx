import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {changedRule, parameterWork, point, TransformationGraph, validateTransformation} from '../transformed-function-rendering.tsx';
import {FunctionTransformationParameterViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'function-transformation-parameter';
export function FunctionTransformationParameterCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateTransformation(id, data);
    const {source, selected, form} = data;
    return <ExerciseCard title="Recover the signed parameter">
        <p>The dashed graph was obtained from the solid graph by the transformation g(x) = {changedRule(form)}.
            Use the corresponding vertices P and Q to find k, including its sign. The fine grid marks half units.</p>
        <TransformationGraph data={data} images={[{trace: selected.trace, label: 'Changed g'}]}/>
        {payload.isSolutionView && <WorkedAnswer>
            <p>Read P = {point(source.vertex)} on f and Q = {point(selected.trace.vertex)} on g.</p>
            <p className="font-serif text-xl" data-role="recovered-parameter">{parameterWork(form, source.vertex, selected.trace.vertex)} = {selected.k}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
export const FunctionTransformationParameter = withConfig(FunctionTransformationParameterViewSchema, FunctionTransformationParameterCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<FunctionTransformationParameter payload={payload}/>);
};
