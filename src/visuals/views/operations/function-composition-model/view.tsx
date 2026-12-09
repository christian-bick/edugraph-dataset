import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {ComponentRules, inputSet, Rule, validateCombinedFunctions} from '../combined-function-rendering.tsx';
import {FunctionCompositionModelViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'function-composition-model';
export function FunctionCompositionModelCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateCombinedFunctions(id, data);
    return <ExerciseCard title="Build the two-stage calibration rule">
        <p>A raw reading x enters stage g. Its output u is the intermediate reading sent to stage f, which produces the calibrated reading y.</p>
        <ComponentRules data={data} sequential/>
        <p>Write one rule for y in terms of x. Which real raw readings can pass through both stages?</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>First u = g(x). Substitute that entire intermediate reading for the input of f.</p>
            <p className="font-serif text-xl" data-role="composite-rule">y = f(g(x)) = <Rule node={data.composition.rule}/></p>
            <p>The second stage accepts g(x) ∈ {inputSet(data.f.domain)}. For g(x) = <Rule node={data.g.rule}/>,
                this requires x ∈ {inputSet(data.composition.outerPreimage)}.</p>
            <p>Intersect those inputs with the first stage’s domain. <strong>Domain</strong> <span className="font-serif">x ∈ {inputSet(data.composition.domain)}</span>.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
export const FunctionCompositionModel = withConfig(FunctionCompositionModelViewSchema, FunctionCompositionModelCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<FunctionCompositionModel payload={payload}/>);
};
