import {createRoot} from 'react-dom/client';
import {residualPlotRuns} from '../../../../types/bivariate-residual-plots.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isBivariateResidualAssessmentProblem} from '../../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {CoordinatePlot, equationText, ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {measurementLabel} from '../bivariate-measurement-display.tsx';
import {ResidualPlotFitAssessmentViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'residual-plot-fit-assessment';
export function ResidualPlotFitAssessmentCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isBivariateResidualAssessmentProblem(data)) throw new ViewValidationError(id, 'Expected paired signed residuals and model predictions.');
    const {isSolutionView: answer} = payload, {unit} = data.output, xLabel = measurementLabel(data.input);
    const runs = residualPlotRuns(data), left = runs[0][0]!.x, right = runs[0].at(-1)!.x;
    const curvatureGap = Math.max(...runs[1].map(p => Math.abs(p.y)));
    return <ExerciseCard title="Plot the residuals and assess the fit">
        <p>Two runs measure {data.output.name.toLowerCase()} ({unit}) against {data.input.name.toLowerCase()} ({data.input.unit}). Both use the proposed line {equationText(data.model.slope, data.model.intercept)}.</p>
        <table className="border-collapse text-center text-base"><thead><tr>{[xLabel, 'Observed A (' + unit + ')', 'Observed B (' + unit + ')', 'Predicted (' + unit + ')'].map(h =>
            <th key={h} className="border border-slate-400 px-2 py-1">{h}</th>)}</tr></thead>
            <tbody>{data.residuals.map((record, i) => <tr key={record.point.x}>{[record.point.x, record.point.y, data.curvedComparison[i]!.y, record.predicted].map((v, j) =>
                <td key={j} className="border border-slate-400 px-2">{v}</td>)}</tr>)}</tbody></table>
        <p>For each run, plot the signed residual (observed − predicted) against the input. Assess the line using the size of the residuals in {unit}, their signs and their pattern around zero.</p>
        <div className="grid grid-cols-2 gap-3">{runs.map((points, i) => {
            const limit = Math.max(...points.map(p => Math.abs(p.y)), 1);
            return <section key={i}><h2 className="font-semibold">Run {i ? 'B' : 'A'}</h2><CoordinatePlot xLabel={xLabel} yLabel={'Residual (' + unit + ')'}
                scalePoints={[{x: left, y: -limit}, {x: right, y: limit}]} line={[{x: left, y: 0}, {x: right, y: 0}]} points={answer ? points : []}/></section>;
        })}</div>
        {answer && <WorkedAnswer><p>In run A the largest absolute residual is {data.fitEvidence.largestGap} {unit}.
            {' '}{data.fitEvidence.below === 0 ? 'The residuals are positive, so the line consistently underpredicts.'
                : data.fitEvidence.above === 0 ? 'The residuals are negative, so the line consistently overpredicts.'
                    : 'Small residuals appear on both sides of zero without a systematic bend. The line reasonably describes the trend at this scale.'}</p>
            <p>In run B the signed residuals fall and then rise as the input increases. This pattern shows curvature the line misses. Its largest absolute prediction error is {curvatureGap} {unit}.</p></WorkedAnswer>}
    </ExerciseCard>;
}
const View = withConfig(ResidualPlotFitAssessmentViewSchema, ResidualPlotFitAssessmentCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const node = document.getElementById('view');
    if (!node) return;
    root ??= createRoot(node);
    root.render(<View payload={payload}/>);
};
