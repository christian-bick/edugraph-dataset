import type {BivariateCategoricalDataProblem} from '../../../types/problems.ts';
import {isEventTable, tableEventCell} from '../../../types/problem-guards/categorical-event-sample.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {exactNumericValue} from '../operations/numerical-power-expression-format.tsx';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {TwoWayTable} from './bivariate-categorical-display.tsx';

type Props = {data:BivariateCategoricalDataProblem; answer:boolean};
const check = (id: string,data:BivariateCategoricalDataProblem) => {
    if (!isEventTable(data)) throw new ViewValidationError(id,'The paired records, table margins and event probabilities must agree.');
};
export function TwoWayTableIndependenceTest({data,answer}: Props) {
    check('two-way-table-independence-test',data);
    const sample = data.eventSample;
    const [row,column] = tableEventCell(data,sample?.group ?? 0);
    const nr = data.rowTotals[row], nc = data.columnTotals[column], joint = data.counts[row][column];
    // On a positive-margin 2×2 table, equal conditional rates across the two groups are equivalent to independence.
    const independent = sample?.independent ?? !data.conditional.differs;
    return <ExerciseCard title="Decide whether the two events are independent">
        <p>Choose one of the {data.total} recorded students uniformly at random. Event A is “{data.row.levels[row]}”
            and event B is “{data.column.levels[column]}”.</p>
        <TwoWayTable data={data} showRelativeFrequencies={false}/>
        <p>Calculate P(A), P(B) and P(A ∩ B). Compare the joint probability with the product of the marginal probabilities.
            Are A and B independent for this draw?</p>
        {answer && <WorkedAnswer>
            <p>The row contains {nr} of the {data.total} students, so P(A) = {nr}/{data.total}. The column contains {nc}, so P(B) = {nc}/{data.total}.</p>
            <p>The intersection contains {joint} students. Therefore P(A ∩ B) = {joint}/{data.total}
                {sample && <> = {exactNumericValue(sample.jointProbability)}</>}, while P(A)P(B) = ({nr}/{data.total})({nc}/{data.total})
                {sample && <> = {exactNumericValue(sample.productOfMarginals)}</>}.</p>
            <p>{independent ? 'The quantities are equal. A and B are independent' : 'The quantities are unequal. A and B are dependent'}
                {' '}for a uniform selection from these recorded students.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
export function TwoWayTableConditionalEstimate({data,answer}: Props) {
    check('two-way-table-conditional-estimate',data);
    const group = data.eventSample?.group ?? 0;
    const [row,column] = tableEventCell(data,group), byRow = data.conditional.orientation === 'row';
    const condition = byRow ? data.row.levels[row] : data.column.levels[column], event = byRow ? data.column.levels[column] : data.row.levels[row];
    const denominator = data.conditional.denominators[group], numerator = data.conditional.numerators[group];
    return <ExerciseCard title="Estimate a conditional probability from a sample">
        <p>{data.eventSample ? 'A school took a simple random sample' : 'Suppose a school took a simple random sample'}
            {' '}of {data.total} students and recorded both categories for each student.</p>
        <TwoWayTable data={data} showRelativeFrequencies={false}/>
        <p>A student is randomly chosen from this school. Estimate the probability of “{event}” given “{condition}”.
            Show which counts belong in the fraction and interpret your estimate for that subgroup.</p>
        {answer && <WorkedAnswer>
            <p>Condition on the {byRow ? 'row' : 'column'} “{condition}”. Its total, {denominator}, supplies the denominator.
                Of these students, {numerator} are also in “{event}”.</p>
            <p>The observed conditional relative frequency is {numerator}/{denominator} = <strong>{exactNumericValue(data.conditional.proportions[group])}</strong>.</p>
            <p>For a randomly chosen student from this school in the “{condition}” group,
                we estimate the chance of “{event}” by that sample fraction.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
