import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {baseRule, changedRule, domain, motion, point, TransformationGraph, validateTransformation} from '../transformed-function-rendering.tsx';
import {FunctionTransformationEffectViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'function-transformation-effect';
export function FunctionTransformationEffectCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateTransformation(id, data);
    const {source, selected, form} = data;
    return <ExerciseCard title="Interpret the graph change">
        <p className="font-serif text-xl">f(x) = {baseRule(data)},　x ∈ {domain(source)}<br/>g(x) = {changedRule(form, selected.k)}</p>
        <p>Describe how the transformation moves the graph. Give the new position of the labeled vertex and the new domain,
            including which endpoints belong.</p>
        <TransformationGraph data={data} images={payload.isSolutionView ? [{trace: selected.trace, label: 'Changed g'}] : []}/>
        {payload.isSolutionView && <WorkedAnswer>
            <p>{motion(form, selected)}</p>
            <p>Vertex P {point(source.vertex)} becomes Q {point(selected.trace.vertex)}.
                The domain changes from {domain(source)} to {domain(selected.trace)}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
export const FunctionTransformationEffect = withConfig(FunctionTransformationEffectViewSchema, FunctionTransformationEffectCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<FunctionTransformationEffect payload={payload}/>);
};
