import type {SignedAffineQuantityProblem} from '../../../types/functions-and-bivariate-statistics.ts';
import type {AbstractProblem, RenderPayload} from '../../../types/ml-engine.ts';
import {isSignedAffineQuantityProblem} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {CoordinatePlot, ExerciseCard, NumberPairsTable, WorkedAnswer} from '../quantitative-display.tsx';

type Representation = 'table' | 'graph' | 'description' | 'pairs';

function measured(value: number, unit: string): string {
    const singular = Math.abs(value) === 1 && unit.endsWith('s');
    return `${value} ${singular ? unit.slice(0, -1) : unit}`;
}

function ObservationSource({data, representation}: {data: SignedAffineQuantityProblem; representation: Representation}) {
    const {input, output, parameterWitness: {first, second}} = data;
    const points = [first, second];
    const xLabel = `Input x (${input.unit})`;
    const yLabel = `Output y (${output.unit})`;
    switch (representation) {
        case 'pairs': return <p>The two observations, in (x, y) order, are <strong>({first.x}, {first.y})</strong> and <strong>({second.x}, {second.y})</strong>.</p>;
        case 'table': return <NumberPairsTable points={points} xLabel={xLabel} yLabel={yLabel} />;
        case 'graph': return <CoordinatePlot scalePoints={points} points={points} line={points}
            labeledPoints={points} xLabel={xLabel} yLabel={yLabel} />;
        case 'description': return <p>At the first observation, the {input.name.toLowerCase()} was {measured(first.x, input.unit)} and the {output.name.toLowerCase()} was {measured(first.y, output.unit)}.
            At the second, the {input.name.toLowerCase()} was {measured(second.x, input.unit)} and the {output.name.toLowerCase()} was {measured(second.y, output.unit)}.</p>;
    }
}

const grouped = (value: number): string => value < 0 ? `(${value})` : String(value);

export function AffineParameterDeterminationExercise({payload, representation}: {
    payload: RenderPayload<AbstractProblem<SignedAffineQuantityProblem>>;
    representation: Representation;
}) {
    const data = payload.problem.data;
    if (!isSignedAffineQuantityProblem(data)) {
        throw new ViewValidationError(payload.viewId, 'Expected a consistent affine model with two observations.');
    }
    const {input, output, parameterWitness: {first, second}, relation: {slope, intercept}} = data;
    return <ExerciseCard title="Rate and initial value">
        <p>x is {input.name.toLowerCase()} in {input.unit}. y is {output.name.toLowerCase()} in {output.unit}.</p>
        <ObservationSource data={data} representation={representation} />
        <p>The variables follow a linear model y = mx + b. Use the observations to find the rate of change m and the initial value b. Show your work.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>m = Δy ÷ Δx = ({grouped(second.y)} − {grouped(first.y)}) ÷ ({second.x} − {first.x}) = {slope}.
                For each unit increase in x, y changes by {measured(slope, output.unit)}.</p>
            <p>b = y − mx = {first.y} − {grouped(slope)} × {first.x} = {intercept}.</p>
            <p>At x = 0, the model gives y = b, so the initial value is {measured(intercept, output.unit)}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
