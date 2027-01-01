import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSafeInteger} from '../../../../types/problem-guards/values.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {SymbolicSequenceExtensionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'symbolic-sequence-extension';

export function SymbolicSequenceExtensionCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!data || data.kind !== 'variable-sequence' || data.variable !== 'a' || (data.rule !== 'add' && data.rule !== 'multiply')
        || !isSafeInteger(data.amount) || data.amount < 2 || data.amount > 9) {
        throw new ViewValidationError(VIEW_ID, 'Expected a positive integer increment or factor and a generalized first term.');
    }
    const {amount} = data;
    const additive = data.rule === 'add';
    const rule = additive ? `Add ${amount}` : `Multiply by ${amount}`;
    const terms = [1, 2, 3].map(step => additive ? `a + ${amount * step}` : `${amount ** step}a`);
    return <ExerciseCard title="Continue the sequence for any first number">
        <p>Let <i>a</i> represent any positive integer. {rule} at each step. Write the next three terms as expressions in <i>a</i>.</p>
        <div className="flex items-center gap-2 text-center text-lg" aria-label="Sequence terms">
            <span className="min-w-20 rounded border border-slate-400 px-2 py-2"><i>a</i></span>
            {terms.map((term, index) => <span className="flex items-center gap-2" key={term}>
                <span aria-hidden="true">→</span>
                <span className={`inline-block min-w-20 rounded border px-2 py-2 ${isSolutionView ? 'border-emerald-500 bg-emerald-50' : 'border-slate-400'}`}
                    aria-label={`Term ${index + 2}`}>{isSolutionView ? term : ' '}</span>
            </span>)}
        </div>
        {isSolutionView && <WorkedAnswer><p>{additive
            ? `After one, two or three steps, add ${amount}, ${amount * 2} or ${amount * 3} to the same starting number a.`
            : `After one, two or three steps, the same first value a has been multiplied by ${amount}, ${amount}² or ${amount}³.`}
            {' '}The rule uses the same operations for every positive integer a.</p></WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(SymbolicSequenceExtensionViewSchema, SymbolicSequenceExtensionCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
