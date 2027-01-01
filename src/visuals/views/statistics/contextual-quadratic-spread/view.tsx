import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isNumericalDataProblem} from '../../../../types/problem-guards/numerical-data.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {AttributeRecords, contextUnit} from '../data-context-format.tsx';
import {distributionArithmetic, distributionValue, observationValue} from '../numerical-distribution-format.tsx';
import {ContextualQuadraticSpreadViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'contextual-quadratic-spread';
type Payload = ViewRenderPayload<typeof id>;

export function ContextualQuadraticSpreadCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    const proof = isNumericalDataProblem(data) && data.relations.find(relation => relation.kind === 'quadratic-spread');
    if (!proof) throw new ViewValidationError(id, 'Expected observed numerical records and a verified squared-deviation calculation.');
    const unit = contextUnit(data);
    const variance = proof.quotient.result;
    const deviation = Math.sqrt(variance.numerator / variance.denominator);
    return <ExerciseCard title="Calculate observed variance and standard deviation">
        <p>These observations come from {data.study.populationName}. The table shows {data.study.attribute.name} in {unit}.</p>
        <AttributeRecords data={data} />
        <p>Show the deviations from the observed mean and their squares. Divide the sum of squares by the number of records. Calculate the standard deviation and explain the units of both results.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>Observed mean = {distributionValue(data.summary.sum)} ÷ {data.summary.count} = <strong>{distributionValue(data.summary.mean)} {unit}</strong>.</p>
            <table className="w-full text-center tabular-nums">
                <thead><tr><th scope="col">Observation</th><th scope="col">Deviation</th><th scope="col">Squared deviation</th></tr></thead>
                <tbody>{proof.squares.map(({recordId, difference, square}) => <tr key={recordId}>
                    <td>{observationValue(data, recordId)}</td><td>{distributionValue(difference)}</td><td>{distributionValue(square)}</td>
                </tr>)}</tbody>
            </table>
            <p><strong>Variance</strong> {distributionArithmetic(proof.quotient)} in squared {unit}. It is the average squared distance from the mean.</p>
            <p><strong>Standard deviation</strong> √({distributionValue(variance)}) {Number.isInteger(deviation) ? '=' : '≈'} {Number(deviation.toFixed(3))} {unit}. The square root returns the spread to the unit of the observations.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(ContextualQuadraticSpreadViewSchema, ContextualQuadraticSpreadCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
