import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isAngleEquationConfigurationProblem} from '../../../../types/problem-guards/angle-equation-configuration.ts';
import type {AngleEquationProofStep, AngleEquationRelation} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {StatementExpression, StatementRelation} from '../../operations/algebra-statement-format.tsx';
import {ExactNumericExpression, exactNumericValue} from '../../operations/numerical-power-expression-format.tsx';
import {angleEquationColor, AngleEquationDiagram, nameOfMarkedAngle} from '../angle-equation-diagram.tsx';
import {AngleRelationEquationSolveViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'angle-relation-equation-solve';
const reasons: Record<AngleEquationRelation, string> = {
    supplementary: 'The marked angles form a straight angle, so their measures add to 180°.',
    complementary: 'The square marks a right angle, so the two measures add to 90°.',
    vertical: 'The marked angles are opposite each other at the intersection. Vertical angles have equal measures.',
    adjacent: 'The marked angles share ray OB and together fill the labeled whole angle. Add their measures.'
};

function stepInstruction(step: AngleEquationProofStep): string {
    if (step.kind === 'collect') return 'Combine the like terms.';
    const value = exactNumericValue(step.amount);
    if (step.kind === 'divide') return `Divide both sides by ${value}.`;
    const operand = step.kind === 'subtract-variable' ? `${value}x` : value;
    return `Subtract ${step.amount.numerator < 0 ? `(${operand})` : operand} from both sides.`;
}

export function AngleRelationEquationSolveCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'rays', 'angles', 'target', 'equation', 'steps', 'solution', 'substitution']);
    if (!isAngleEquationConfigurationProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected valid marked rays, an exact angle equation and its substitution proof.');
    }

    const {angles, target, variable, equation, steps, substitution} = data;
    const requested = nameOfMarkedAngle(angles[target]);
    return <main className="w-[740px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Model and solve the angle equation</h1>
        <p className="mt-4">Use the relationship between the marked angles to write an equation. Solve for the rational number <i>x</i>,
            then find the measure of <strong>∠{requested}</strong> in degrees.</p>
        <section className="mt-4 rounded-lg border border-slate-300 bg-white p-3">
            <AngleEquationDiagram data={data} />
            <div className="flex flex-wrap justify-center gap-3">
                {angles.map((angle, index) => <p key={index} className="rounded-lg border border-current px-3 py-1 font-semibold"
                    style={{color: angleEquationColor(index)}} data-role="angle-equation-given-expression">
                    m∠{nameOfMarkedAngle(angle)} = (<StatementExpression node={angle.expression} variable={variable} />)°
                </p>)}
            </div>
        </section>
        {payload.isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4">
            <p>{reasons[data.profile]}</p>
            <p className="text-xl" data-role="angle-equation-model"><StatementRelation statement={equation} variable={variable} /></p>
            <ol className="space-y-2" data-role="angle-equation-steps">
                {steps.map((step, index) => <li key={index} className="flex flex-wrap items-baseline gap-x-3">
                    <span>{stepInstruction(step)}</span>
                    <span className="font-semibold"><StatementRelation statement={step.equation} variable={variable} /></span>
                </li>)}
            </ol>
            <p className="border-t border-slate-200 pt-2 font-semibold" data-role="angle-equation-answer">
                m∠{requested} = (<ExactNumericExpression node={substitution.expression} />)° = {exactNumericValue(substitution.finalValue)}°.
            </p>
        </section>}
    </main>;
}

export const AngleRelationEquationSolve = withConfig(AngleRelationEquationSolveViewSchema, AngleRelationEquationSolveCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<AngleRelationEquationSolve payload={payload} />);
        }
    };
}
