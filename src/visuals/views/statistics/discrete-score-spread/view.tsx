import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isCanonicalSignedRational} from '../../../../types/problem-guards/signed-rational.ts';
import {isDenseArray, isRecord, isSafeInteger} from '../../../../types/problem-guards/values.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {exactNumericValue} from '../../operations/numerical-power-expression-format.tsx';
import {DiscreteScoreSpreadViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'discrete-score-spread';
type Payload = ViewRenderPayload<typeof id>;

export function DiscreteScoreSpreadCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    validateProblemData(id, data, ['spread', 'distribution', 'total']);
    const {spread, distribution, total} = data;
    if (!isDenseArray(distribution) || !distribution.every(row => isRecord(row) && isSafeInteger(row.value)
        && isSafeInteger(row.count) && row.count > 0) || !isSafeInteger(total) || total <= 0
        || distribution.reduce((sum, row) => sum + row.count, 0) !== total
        || new Set(distribution.map(row => row.value)).size !== distribution.length
        || !isRecord(spread) || !isCanonicalSignedRational(spread.expectation)
        || !isCanonicalSignedRational(spread.variance) || spread.variance.numerator < 0
        || !isDenseArray(spread.rows) || spread.rows.length !== distribution.length
        || !spread.rows.every(row => isRecord(row) && isCanonicalSignedRational(row.difference)
            && isCanonicalSignedRational(row.weightedSquare) && row.weightedSquare.numerator >= 0)) {
        throw new ViewValidationError(id, 'Expected a discrete law and complete probability-weighted deviations.');
    }
    const {expectation, variance, rows} = spread;
    const deviation = Math.sqrt(variance.numerator / variance.denominator);
    return <ExerciseCard title="Find the spread of a random score">
        <p>The table gives the possible scores for a single play and their probabilities.</p>
        <table className="w-full border-collapse text-center font-mono"><tbody>
            <tr className="bg-slate-100"><th scope="row" className="p-2 text-left">Score x (points)</th>{distribution.map(({value}) => <td key={value} className="p-2">{value}</td>)}</tr>
            <tr className="border-b border-slate-200"><th scope="row" className="p-2 text-left">P(X = x)</th>{distribution.map(({value, count}) => <td key={value} className="p-2">{count}/{total}</td>)}</tr>
        </tbody></table>
        <p>Find the expected score. Weight each squared difference from the expectation by its probability, then calculate and interpret the standard deviation.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p className="font-mono">μ = {distribution.map(({value, count}) => `${value} × ${count}/${total}`).join(' + ')} = {exactNumericValue(expectation)} points</p>
            <table className="w-full text-center tabular-nums">
                <thead><tr><th scope="col">Score x</th><th scope="col">x − μ</th><th scope="col">P(X = x) × (x − μ)²</th></tr></thead>
                <tbody>{distribution.map(({value, count}, index) => <tr key={value}><td>{value}</td>
                    <td>{exactNumericValue(rows[index]!.difference)}</td><td>{count}/{total} × ({exactNumericValue(rows[index]!.difference)})² = {exactNumericValue(rows[index]!.weightedSquare)}</td>
                </tr>)}</tbody>
            </table>
            <p>Adding the weighted squares gives a variance of {exactNumericValue(variance)} squared points.</p>
            <p>The standard deviation <strong>√({exactNumericValue(variance)}) {Number.isInteger(deviation) ? '=' : '≈'} {Number(deviation.toFixed(3))} points</strong> describes the spread of the score on one play around its expected value.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(DiscreteScoreSpreadViewSchema, DiscreteScoreSpreadCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
