import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isFunctionCorrespondencesProblem} from '../../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ExerciseCard, NumberPairsTable, WorkedAnswer} from '../../quantitative-display.tsx';
import {FunctionRuleClassificationViewSchema} from './spec.ts';
import {FunctionSetClassification} from '../function-set-classification.tsx';
import '../../../../tailwind.css';

const VIEW_ID = 'function-rule-classification';

export function FunctionRuleClassificationCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {data} = payload.problem;
    if (!isFunctionCorrespondencesProblem(data)) throw new ViewValidationError(VIEW_ID, 'The problem data does not satisfy its mathematical contract.');
    if (data.setStudy) return <FunctionSetClassification study={data.setStudy} seed={payload.seed} answer={payload.isSolutionView}/>;
    const cases = [data.valid, ...data.alternatives];
    const shifted = cases.map((_, index) => cases[(index + (payload.seed >>> 0)) % cases.length]!);
    return <ExerciseCard title="Which rule is a function?">
        <p>Each rule has the allowed inputs {data.valid.inputs.join(', ')}. Which assigns exactly one output to every allowed input? Use the input–output records to explain your choice.</p>
        <div className="grid grid-cols-3 gap-3">{shifted.map(({pairs}, index) => <section key={index}>
            <h2 className="mb-1 font-medium">Rule {index + 1}</h2><NumberPairsTable points={pairs} />
        </section>)}</div>
        {payload.isSolutionView && <WorkedAnswer>
            {shifted.map(({missingInput, conflictingInput}, index) => <p key={index}>Rule {index + 1}. {
                missingInput !== null ? `Input ${missingInput} has no output.`
                    : conflictingInput !== null ? `Input ${conflictingInput} has two different outputs.`
                        : 'Every input has exactly one output. Different inputs may share the same output.'
            }</p>)}
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const FunctionRuleClassification = withConfig(FunctionRuleClassificationViewSchema, FunctionRuleClassificationCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<FunctionRuleClassification payload={payload} />);
    };
}
