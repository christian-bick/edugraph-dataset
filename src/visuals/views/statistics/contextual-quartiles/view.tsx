import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isNumericalDataProblem} from '../../../../types/problem-guards/numerical-data.ts';
import type {NumericalDataProblem, NumericalDataScalar, NumericalMiddle} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {distributionUnit, distributionValue, observationValue} from '../numerical-distribution-format.tsx';
import {ContextualQuartilesViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'contextual-quartiles';

function measurementUnit(value: NumericalDataScalar, unit: string) {
    if (Math.abs(value.numerator) !== value.denominator) return unit;
    return unit === 'degrees Celsius' ? 'degree Celsius' : unit.replace(/s$/, '');
}

function middleEquation(middle: NumericalMiddle) {
    const values = middle.centralValues.map(distributionValue);
    return values.length === 1 ? values[0] : `(${values.join(' + ')}) ÷ 2 = ${distributionValue(middle.value)}`;
}

function HalfWork({data, half, lower}: {data: NumericalDataProblem; half: NumericalMiddle; lower: boolean}) {
    const place = lower ? 'lower' : 'upper';
    const name = lower ? 'Q1' : 'Q3';
    return <div className="space-y-1" data-role={lower ? 'lower-quartile-work' : 'upper-quartile-work'}>
        <p><strong>{lower ? 'Lower' : 'Upper'} half</strong></p>
        <ul className="flex flex-wrap gap-1" aria-label={`Ordered ${place} half`}>
            {half.orderedRecordIds.map(recordId => <li key={recordId}
                className={half.centralRecordIds.includes(recordId) ? 'rounded border border-emerald-700 bg-emerald-200 px-2 font-mono' : 'rounded border border-emerald-200 bg-white px-2 font-mono'}>
                {observationValue(data, recordId)}
            </li>)}
        </ul>
        <p className="font-mono">{name} = {middleEquation(half)} {measurementUnit(half.value, distributionUnit(data.study))}</p>
    </div>;
}

export function ContextualQuartilesCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isNumericalDataProblem(data)) throw new ViewValidationError(id, 'Expected coherent observations with exact quartile evidence.');
    const {summary, records, study} = data;
    const {lowerHalf, upperHalf, q1, q3} = summary.quartiles;
    const unit = distributionUnit(study);
    const start = 1 + (payload.seed % (records.length - 1));
    const presented = [...records.slice(start), ...records.slice(0, start)];
    return <ExerciseCard title="Find and interpret the quartiles">
        <p>These observations show the {study.attribute.name} in {unit} for {study.populationName}.</p>
        <ul className="flex flex-wrap gap-2 rounded-lg bg-slate-50 p-3" aria-label={`Recorded values in ${unit}`}>
            {presented.map(record => <li className="rounded border border-slate-300 bg-white px-3 py-1 font-mono" key={record.id}
                data-role="quartile-given-observation">{distributionValue(record.value)}</li>)}
        </ul>
        <p>Order the values and split them into two equal halves. With an odd number of observations, leave the center observation out of both halves.
            Take the median of each half, averaging its middle pair when needed.</p>
        <p>Find Q1 and Q3 and explain each cut point in {unit}. Keep repeated observations in the list.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p data-role="ordered-quartile-observations">In order {summary.orderedRecordIds.map(id => observationValue(data, id)).join(', ')}.</p>
            <p>{summary.median.centralRecordIds.length === 1
                ? <>Position {summary.median.positions[0]} holds the center observation, {distributionValue(summary.median.value)}
                    {' '}{measurementUnit(summary.median.value, unit)}. Leave that one observation out of both halves.</>
                : <>Split between the two middle readings. Their average, the overall median, is {middleEquation(summary.median)} {measurementUnit(summary.median.value, unit)}.</>}</p>
            <div className="grid gap-3 sm:grid-cols-2"><HalfWork data={data} half={lowerHalf} lower /><HalfWork data={data} half={upperHalf} lower={false} /></div>
            <div data-role="quartile-context-meaning" className="space-y-1 border-t border-emerald-300 pt-2">
                <p><strong>Q1 = {distributionValue(q1)} {measurementUnit(q1, unit)}.</strong> At least half the observations in the lower half are at or below this reading.</p>
                <p><strong>Q3 = {distributionValue(q3)} {measurementUnit(q3, unit)}.</strong> At least half the observations in the upper half are at or above this reading.</p>
                <p>Tied values keep separate positions. Several observations can equal a cut point.</p>
            </div>
        </WorkedAnswer>}
    </ExerciseCard>;
}
export const ContextualQuartiles = withConfig(ContextualQuartilesViewSchema, ContextualQuartilesCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<ContextualQuartiles payload={payload} />);
};
