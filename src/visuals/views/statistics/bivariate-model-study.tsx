import {linearSummary} from '../../../types/bivariate-model-study.ts';
import type {BivariateModelObservationProblem} from '../../../types/problems.ts';
import {isBivariateModelObservationProblem} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {CoordinatePlot, equationText, ExerciseCard, NumberPairsTable, WorkedAnswer} from '../quantitative-display.tsx';
import {measurementLabel} from './bivariate-measurement-display.tsx';

type Props = {data: BivariateModelObservationProblem; answer: boolean};
export type CorrelationTool = 'calculator' | 'spreadsheet' | 'software';
const n = (value: number) => Number(value.toFixed(5));
function evidence(data: BivariateModelObservationProblem) {
    if (!isBivariateModelObservationProblem(data)) throw new ViewValidationError('bivariate-model-study', 'Expected paired observations with a reproducible fitted model.');
    const points = data.study?.selected === 'curvedComparison' ? data.curvedComparison : data.observations;
    const linear = data.study?.linear ?? linearSummary(points);
    return {points, linear, xLabel: measurementLabel(data.input), yLabel: measurementLabel(data.output)};
}

export function FamilyChoiceTask({data, answer}: Props) {
    const {xLabel, yLabel} = evidence(data);
    const both = [...data.observations, ...data.curvedComparison];
    return <ExerciseCard title="Choose model families for two cultures">
        <p>Two cultures were monitored over equal time intervals. For each, choose an affine model, an exponential model, or neither. Explain what happens to the changes or ratios over equal time intervals.</p>
        <div className="grid grid-cols-2 gap-3">{[data.observations, data.curvedComparison].map((points, i) =>
            <section key={i}><h2 className="font-semibold">Culture {i + 1}</h2><CoordinatePlot points={points} scalePoints={both} xLabel={xLabel} yLabel={yLabel}/></section>)}</div>
        {answer && <WorkedAnswer><p>Culture 1 follows an approximately straight trend. Similar time steps give roughly constant changes in biomass, supporting an affine model.</p>
            <p>{data.study?.comparison === 'exponential'
                ? 'Culture 2 is curved but changes in one direction. Over each day the biomass is multiplied by roughly ' + data.study.exponential!.factor + ', supporting an exponential model.'
                : 'Culture 2 falls and then rises. Neither a constant change nor multiplication by a fixed positive factor can explain that reversal. Neither family fits the full pattern well.'}</p></WorkedAnswer>}
    </ExerciseCard>;
}
export function FitFunctionTask({data, answer, scatter}: Props & {scatter: boolean}) {
    const {points, linear: s, xLabel, yLabel} = evidence(data);
    const exponential = data.study?.profile === 'fit-exponential' || data.study?.profile === 'predict-exponential' ? data.study.exponential : undefined;
    const [first, second] = points;
    return <ExerciseCard title={exponential ? 'Fit an exponential model' : 'Fit an affine model'}>
        <p>Let x denote {xLabel} and y denote {yLabel}.</p>
        {scatter && <CoordinatePlot points={points} scalePoints={points} xLabel={xLabel} yLabel={yLabel}/>}
        <NumberPairsTable points={points} xLabel={xLabel} yLabel={yLabel}/>
        <p>{exponential ? 'Fit y = a · bˣ using the first two observations as calibration points. Show how you find both parameters and write the resulting equation.'
            : 'Use all the observed pairs to fit the least-squares line y = mx + b. Show how the data determine the estimated slope and intercept, then write the equation.'}</p>
        {answer && <WorkedAnswer>{exponential ? <>
            <p>The inputs {first!.x} and {second!.x} differ by one, so b = {second!.y}/{first!.y} = {exponential.factor}.</p>
            <p>From the first pair, a = {first!.y}/{exponential.factor}<sup>{first!.x}</sup> = {exponential.initial}. The fitted model is y = {exponential.initial} · {exponential.factor}<sup>x</sup>.</p>
        </> : <>
            <p>The means are x̄ = {n(s.meanX)} and ȳ = {n(s.meanY)}. The centered sums are Σ(x − x̄)(y − ȳ) = {n(s.xy)} and Σ(x − x̄)² = {n(s.xx)}.</p>
            <p>m = {n(s.xy)}/{n(s.xx)} ≈ {n(s.slope)}, and b = ȳ − mx̄ ≈ {n(s.intercept)}. The fitted equation is {equationText(n(s.slope), n(s.intercept))}.</p>
        </>}</WorkedAnswer>}
    </ExerciseCard>;
}
export function ExponentialPredictionTask({data, answer}: Props) {
    const {points, xLabel, yLabel} = evidence(data), {exponential: e, query} = data.study!;
    if (!e) throw new ViewValidationError('bivariate-model-prediction', 'Expected a fitted exponential law.');
    return <ExerciseCard title="Predict a measurement"><p>{xLabel} is x and {yLabel} is y. The fitted equation is y = {e.initial} · {e.factor}<sup>x</sup>.</p>
        <NumberPairsTable points={points.slice(0, 4)} xLabel={xLabel} yLabel={yLabel}/>
        <p>Use the fitted model to predict the {data.output.name.toLowerCase()} when x = {query} {data.input.unit}.</p>
        {answer && <WorkedAnswer>Substitute x = {query}: y = {e.initial} · {e.factor}<sup>{query}</sup> = {e.initial * e.factor ** query} {data.output.unit}.</WorkedAnswer>}
    </ExerciseCard>;
}

export function CorrelationComputationTask({data, answer, tool}: Props & {tool: CorrelationTool}) {
    const {points, linear, xLabel, yLabel} = evidence(data);
    const last = points.length + 1;
    const entry = tool === 'spreadsheet' ? '=CORREL(A2:A' + last + ',B2:B' + last + ')' : tool === 'software' ? 'cor(x, y, method = "pearson")' : 'LinReg(ax+b) L1,L2';
    const setup = tool === 'spreadsheet' ? 'Use a spreadsheet. Put x in column A and y in column B, with headers in row 1 and one observed pair per row.'
        : tool === 'software' ? 'Use statistical software. Assign the paired columns to numeric vectors x and y in R, keeping each pair in the same position.'
            : 'Use a numerical calculator. Enter the x column in L1 and y in L2, preserving the pairs. Enable regression diagnostics to display r.';
    return <ExerciseCard title="Compute Pearson’s correlation coefficient">
        <p>For x = {xLabel} and y = {yLabel}, the fitted line is {equationText(n(linear.slope), n(linear.intercept))}.</p>
        <NumberPairsTable points={points} xLabel={xLabel} yLabel={yLabel}/>
        <p>{setup} Record the entry or command and report the signed correlation coefficient r to three decimal places.</p>
        {answer && <WorkedAnswer><p>Enter <code>{entry}</code>. The resulting Pearson coefficient is r = {linear.r.toFixed(3)}.</p>
            <p>The calculation uses the paired measurements: r = Σ(x − x̄)(y − ȳ) / √[Σ(x − x̄)² · Σ(y − ȳ)²] = {n(linear.xy)} / √({n(linear.xx)} · {n(linear.yy)}).</p></WorkedAnswer>}
    </ExerciseCard>;
}
export function CorrelationInterpretationTask({data, answer}: Props) {
    const {points, linear, xLabel, yLabel} = evidence(data);
    const min = Math.min(...points.map(p => p.x)), max = Math.max(...points.map(p => p.x));
    const line = [min, max].map(x => ({x, y: linear.slope * x + linear.intercept}));
    const strength = Math.abs(linear.r) < 0.1 ? 'little linear association' : Math.abs(linear.r) >= 0.85 ? 'a strong' : 'a moderate';
    return <ExerciseCard title="Interpret the linear correlation"><p>The fitted line is {equationText(n(linear.slope), n(linear.intercept))}, with Pearson r = {linear.r.toFixed(3)}.</p>
        <CoordinatePlot points={points} line={line} scalePoints={[...points, ...line]} xLabel={xLabel} yLabel={yLabel}/>
        <p>Interpret the direction and strength of the linear association between these quantities. Use the plotted pattern to explain what the coefficient captures.</p>
        {answer && <WorkedAnswer>{Math.abs(linear.r) < 0.1 ? <p>The coefficient is near zero, so there is {strength} between {data.input.name.toLowerCase()} and {data.output.name.toLowerCase()}. The cloud turns: the response falls and then rises, even though no single linear direction describes it.</p> :
            <p>The coefficient indicates {strength} {linear.r > 0 ? 'positive' : 'negative'} linear association. As {data.input.name.toLowerCase()} increases, {data.output.name.toLowerCase()} generally {linear.r > 0 ? 'increases' : 'decreases'}.
                {' '}{data.study?.selected === 'curvedComparison' && data.study.comparison === 'exponential' ? 'The plot also shows curvature that the coefficient alone cannot describe.' : 'The points cluster around the fitted line.'}</p>}</WorkedAnswer>}
    </ExerciseCard>;
}
