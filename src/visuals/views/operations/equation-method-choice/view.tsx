import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {evaluateLinearSide, isEquationMethodConstraintsProblem} from '../../../../types/problem-guards/equation-method.ts';
import {isQuadraticEquationMethodConstraintsProblem} from '../../../../types/problem-guards/quadratic-equation-method-constraints.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {equationNumber, LinearEquationPremise} from '../linear-equation-method-rendering.tsx';
import {exactNumericValue} from '../numerical-power-expression-format.tsx';
import {QuadraticEquationMethodChoice} from '../quadratic-equation-method-choice.tsx';
import {EquationMethodChoiceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'equation-method-choice';
const number = equationNumber;

export function EquationMethodChoiceCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (isQuadraticEquationMethodConstraintsProblem(data)) return <QuadraticEquationMethodChoice data={data} solved={payload.isSolutionView} />;
    validateProblemData(id, data, ['kind', 'sides', 'trials', 'graphStep', 'exactRoot']);
    if (!isEquationMethodConstraintsProblem(data)) throw new ViewValidationError(id, 'Expected one exact root with a bounded trial and graph setup.');
    const [left, right] = data.sides;
    const {numerator, denominator} = data.exactRoot;
    const trial = data.trials.find(input => evaluateLinearSide(left, input) === evaluateLinearSide(right, input));
    const lowerGuide = Math.floor(numerator / denominator / data.graphStep) * data.graphStep;
    const upperGuide = lowerGuide + data.graphStep;
    const simplified = `${left.slope - right.slope}x = ${number(right.intercept - left.intercept)}`;
    return <ExerciseCard title="Choose a method for an exact solution">
        <LinearEquationPremise sides={data.sides} />
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-lg border border-slate-200 px-3 py-2 text-base">
            <dt className="font-semibold">Accuracy</dt><dd>Give the exact value of <i>x</i>.</dd>
            <dt className="font-semibold">Trial table</dt><dd>Available inputs are {data.trials.map(number).join(', ')}.</dd>
            <dt className="font-semibold">Graph paper</dt><dd>Both axes have a grid line every {data.graphStep} unit.</dd>
            <dt className="font-semibold">Algebra</dt><dd>You may transform both sides by hand.</dd>
        </dl>
        <p>Which method would you use? Use this equation and these conditions to justify your choice.
            Explain how another method compares in accuracy or work.</p>
        {payload.isSolutionView && <WorkedAnswer>
            {trial !== undefined
                ? <div data-role="trial-method-recommendation" className="space-y-2">
                    <p><strong>Try the available inputs.</strong> At <i>x</i> = {number(trial)}, the left side equals {number(evaluateLinearSide(left, trial))}
                        {' '}and the right side equals {number(evaluateLinearSide(right, trial))}. Different slopes give just one match.</p>
                    <p>The check gives the exact answer using the short list. Graphing would involve plotting both lines
                        and checking the crossing by substitution. Algebra also gives the exact answer by isolating <i>x</i>.</p>
                </div>
                : <div data-role="algebra-method-recommendation" className="space-y-2">
                    <p><strong>Use algebra.</strong> Collect the <i>x</i>-terms on the left and constants on the right to get {simplified}.
                        Divide by {left.slope - right.slope} to get the exact answer <i>x</i> = {exactNumericValue(data.exactRoot)}.</p>
                    <p>{data.trials.map(input => <span className="block" key={input}>
                        At <i>x</i> = {number(input)}, the sides give {number(evaluateLinearSide(left, input))} and {number(evaluateLinearSide(right, input))}.
                    </span>)} None of the available trials reaches equality.</p>
                    <p>The crossing is between the graph lines at <i>x</i> = {number(lowerGuide)} and <i>x</i> = {number(upperGuide)}.
                        The grid gives an interval. The algebra gives the exact value inside it.</p>
                </div>}
        </WorkedAnswer>}
    </ExerciseCard>;
}
export const EquationMethodChoice = withConfig(EquationMethodChoiceViewSchema, EquationMethodChoiceCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<EquationMethodChoice payload={payload} />);
};
