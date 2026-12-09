import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {ComponentRules, inputSet, operationSign, Rule, validateCombinedFunctions} from '../combined-function-rendering.tsx';
import {exactNumericValue} from '../numerical-power-expression-format.tsx';
import {FunctionArithmeticModelViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'function-arithmetic-model';
const purposes = {
    addition: 'The two channels contribute signed amounts to a net signal. The monitor reports their total.',
    subtraction: 'Channel f measures a signal and channel g supplies its baseline. The monitor reports the signal minus its baseline.',
    multiplication: 'Channel f measures a signal and channel g supplies the gain. The monitor multiplies the signal by that gain.',
    division: 'Channel f measures a signal and channel g supplies a reference. The monitor reports the ratio of the signal to the reference.'
};
export function FunctionArithmeticModelCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateCombinedFunctions(id, data);
    const {arithmetic} = data;
    return <ExerciseCard title="Build the monitor’s output rule">
        <p>Both channels use the same real setting x. {purposes[arithmetic.operation]}</p>
        <ComponentRules data={data}/>
        <p>Write one rule H(x) for the monitor’s output and state its full input domain.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>Combine the readings at the same setting.</p>
            <p className="font-serif text-xl" data-role="pointwise-rule">H(x) = f(x) {operationSign[arithmetic.operation]} g(x)
                {' = '}<Rule node={arithmetic.rule}/>{arithmetic.simplified && <> = <Rule node={arithmetic.simplified}/></>}</p>
            <p>Both channels must admit x.{arithmetic.denominatorZero && <> The reference is zero at x = {exactNumericValue(arithmetic.denominatorZero)},
                so that input is excluded{arithmetic.simplified ? ' even after canceling the common factor' : ''}.</>}</p>
            <p><strong>Domain</strong> <span className="font-serif">x ∈ {inputSet(arithmetic.domain)}</span>.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
export const FunctionArithmeticModel = withConfig(FunctionArithmeticModelViewSchema, FunctionArithmeticModelCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<FunctionArithmeticModel payload={payload}/>);
};
