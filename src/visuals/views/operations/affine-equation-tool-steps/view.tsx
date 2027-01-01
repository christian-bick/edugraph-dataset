import {createRoot} from 'react-dom/client';
import type {AffineEquationReduction} from '../../../../types/equations-and-slope.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {CompleteSolutionArgument, validateReasoningEquation} from '../affine-equation-reasoning.tsx';
import {exactNumericValue} from '../numerical-power-expression-format.tsx';
import {affineEquationLine} from '../single-variable-affine-rendering.tsx';
import {AffineEquationToolStepsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'affine-equation-tool-steps';
type ToolStep = AffineEquationReduction & {
    kind: 'subtract-variable-term' | 'subtract-constant' | 'divide-by-coefficient';
    operand: NonNullable<AffineEquationReduction['operand']>;
};

function isToolStep(step: AffineEquationReduction): step is ToolStep {
    return step.operand !== undefined
        && (step.kind === 'subtract-variable-term' || step.kind === 'subtract-constant' || step.kind === 'divide-by-coefficient');
}

function command(step: ToolStep): string {
    const operand = exactNumericValue(step.operand);
    return step.kind === 'divide-by-coefficient' ? `divide_both(${operand})`
        : `subtract_both(${operand}${step.kind === 'subtract-variable-term' ? 'x' : ''})`;
}

export function AffineEquationToolStepsCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateReasoningEquation(id, data);
    if (data.profile !== 'solve' || data.solution.kind !== 'one' || data.reductions.length === 0 || !data.reductions.every(isToolStep)) {
        throw new ViewValidationError(id, 'Expected a unique solution with a nonempty sequence of two-sided commands.');
    }
    const solved = payload.isSolutionView;
    return <ExerciseCard title="Complete a digital algebra step">
        <p>Fill in the first command and the equality that the tool should display.
            Then finish isolating <i>x</i> and verify your answer in the original equation.</p>
        <div className="rounded-lg border border-slate-300 text-base" aria-label="Digital algebra workspace">
            <p className="rounded-t-lg bg-slate-800 px-3 py-2 font-semibold text-white">Algebra workspace</p>
            <p className="px-3 pt-2">Use <code>subtract_both(term)</code> or <code>divide_both(number)</code> to apply the same operation on both sides.</p>
            <p className="px-3 py-2"><strong>Input</strong> <code className="ml-3">{affineEquationLine(data.equation)}</code></p>
            <table className="w-full border-collapse text-left">
                <thead className="bg-slate-100"><tr><th scope="col" className="px-3 py-1">Command</th><th scope="col" className="px-3 py-1">Resulting equality</th></tr></thead>
                <tbody>{solved ? data.reductions.map((step, index) => <tr key={index} data-role="completed-tool-step">
                    <td className="border-t border-slate-200 px-3 py-1 font-mono">{command(step)}</td>
                    <td className="border-t border-slate-200 px-3 py-1 font-mono">{affineEquationLine(step.equation)}</td>
                </tr>) : <tr data-role="missing-tool-step">
                    <td className="px-3 py-1 font-mono" aria-label="Missing command">________________</td>
                    <td className="px-3 py-1 font-mono" aria-label="Missing resulting equality">________________</td>
                </tr>}</tbody>
            </table>
        </div>
        {solved && <WorkedAnswer>
            <p>Adding back a subtracted term reverses each subtraction. Multiplying by the nonzero divisor
                reverses the division. Every command preserves the solutions.</p>
            <CompleteSolutionArgument data={data} />
        </WorkedAnswer>}
    </ExerciseCard>;
}
export const AffineEquationToolSteps = withConfig(AffineEquationToolStepsViewSchema, AffineEquationToolStepsCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<AffineEquationToolSteps payload={payload} />);
};
