import type {AffineRule, SignedAffineQuantityProblem} from '../../../types/grade-08-functions-statistics.ts';
import {CoordinatePlot, equationText, ExerciseCard, NumberPairsTable, WorkedAnswer} from '../grade-08-quantitative-display.tsx';

export function SignedAffineModel({data, solved}: {data: SignedAffineQuantityProblem; solved: boolean}) {
    const {input, output, relation} = data;
    const rate = relation.direction === 'constant'
        ? `${output.name} stays fixed as time passes.`
        : `${output.name} ${relation.direction === 'increasing' ? 'increases' : 'decreases'} by ${Math.abs(relation.slope)} ${output.unit} per unit of elapsed time (${input.unit}).`;
    return <ExerciseCard title="Write a linear model">
        <p>At the start of the observation, {output.name.toLowerCase()} is {relation.intercept} {output.unit}. {rate}</p>
        <p>The observation lasts {relation.points.at(-1)!.x} {input.unit}. Write an equation for {output.name.toLowerCase()} in terms of {input.name.toLowerCase()}. Define the letters and state the time interval where the model applies.</p>
        {solved && <WorkedAnswer>
            <p className="text-xl">{equationText(relation.slope, relation.intercept)}</p>
            <p>The input x is {input.name.toLowerCase()} in {input.unit}, from 0 to {relation.points.at(-1)!.x}.
                The output y is {output.name.toLowerCase()} in {output.unit}.</p>
            <p>The change per input unit is {relation.slope} {output.unit} per unit of elapsed time ({input.unit}).
                The output at x = 0 is {relation.intercept} {output.unit}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function AffineQuantityLabels({data}: {data: SignedAffineQuantityProblem}) {
    return <p>x is {data.input.name.toLowerCase()} in {data.input.unit}. y is {data.output.name.toLowerCase()} in {data.output.unit}.</p>;
}

export function SignedAffineSource({data, representation}: {
    data: SignedAffineQuantityProblem;
    representation: 'table' | 'graph';
}) {
    const {input, output} = data;
    const points = data.relation.points;
    const xLabel = `Input x (${input.unit})`;
    const yLabel = `Output y (${output.unit})`;
    switch (representation) {
        case 'graph': return <CoordinatePlot scalePoints={points} points={points} line={points}
            labeledPoints={[data.parameterWitness.initial, data.parameterWitness.first, data.parameterWitness.second]} xLabel={xLabel} yLabel={yLabel} />;
        case 'table': return <NumberPairsTable points={points} xLabel={xLabel} yLabel={yLabel} />;
    }
}

export function describeRate({slope, direction}: AffineRule, outputUnit: string, inputUnit: string) {
    return direction === 'constant' ? 'The output does not change as the input increases.'
        : `The output ${direction === 'increasing' ? 'increases' : 'decreases'} by ${Math.abs(slope)} ${outputUnit} per unit of input (${inputUnit}).`;
}
