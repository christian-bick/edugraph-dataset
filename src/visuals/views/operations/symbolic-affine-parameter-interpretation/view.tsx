import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSignedAffineQuantityProblem} from '../../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {AffineQuantityLabels} from '../signed-affine-quantity-display.tsx';
import {SymbolicAffineParameterInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';
const id = 'symbolic-affine-parameter-interpretation';
type Payload = ViewRenderPayload<typeof id>;
const signed = (n: number) => String(n).replace('-', '−');
const timeUnit: Record<string, string> = {hours: 'hour', minutes: 'minute', seconds: 'second'};
export function SymbolicAffineParameterInterpretationCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    if (!isSignedAffineQuantityProblem(data))
        throw new ViewValidationError(id, 'Expected a contextual affine rule with its observed value at zero.');
    const {relation, input, output, parameterWitness} = data;
    const name = output.name.toLowerCase(),
        unit = timeUnit[input.unit] ?? input.unit;
    const change =
        relation.slope === 0
            ? 'stays constant'
            : (relation.slope > 0 ? 'increases' : 'decreases') + ' by ' + Math.abs(relation.slope) + ' ' + output.unit;
    return (
        <ExerciseCard title="Interpret the model parameters">
            <AffineQuantityLabels data={data} />
            <p>During the observation, 0 ≤ x ≤ {relation.points.at(-1)!.x}. The model is</p>
            <p className="text-xl font-semibold">
                y = {signed(relation.slope)} · x {relation.intercept < 0 ? '−' : '+'} {Math.abs(relation.intercept)}.
            </p>
            <p>
                What does the signed coefficient of x tell you about the change in {name} per {unit}? What does the constant
                term tell you about {name} at the start? Give units for both.
            </p>
            {payload.isSolutionView && (
                <WorkedAnswer>
                    <p>
                        The rate is {signed(relation.slope)} {output.unit} per {unit}. For each additional {unit} of elapsed
                        time, {name} {change}.
                    </p>
                    <p>
                        At x = 0, the term containing x is zero and y = {signed(parameterWitness.initial.y)}. The initial{' '}
                        {name} is {signed(parameterWitness.initial.y)} {output.unit}.
                    </p>
                    <p>
                        At x = {parameterWitness.first.x}, the model gives y = {signed(parameterWitness.first.y)}. The change
                        from the starting value is {signed(parameterWitness.first.y - parameterWitness.initial.y)}{' '}
                        {output.unit} over that interval.
                    </p>
                </WorkedAnswer>
            )}
        </ExerciseCard>
    );
}
const View = withConfig(SymbolicAffineParameterInterpretationViewSchema, SymbolicAffineParameterInterpretationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined')
    window.renderView = (payload: Payload) => {
        const el = document.getElementById('view');
        if (!el) return;
        root ??= createRoot(el);
        root.render(<View payload={payload} />);
    };
