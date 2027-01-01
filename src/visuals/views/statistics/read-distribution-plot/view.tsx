import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isNumericalDataProblem} from '../../../../types/problem-guards/numerical-data.ts';
import type {NumericalDataProblem} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {NumericalConstructionPlot} from '../numerical-distribution-construction-plot.tsx';
import {distributionUnit, distributionValue} from '../numerical-distribution-format.tsx';
import {ReadDistributionPlotViewSchema, type ReadDistributionPlotViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const id = 'read-distribution-plot';
type Payload = ViewRenderPayload<typeof id>;

function HistogramReading({data, solved, seed}: {data: NumericalDataProblem; solved: boolean; seed: number}) {
    const {bins} = data.plots.histogram;
    const occupied = bins.filter(bin => bin.count > 0);
    const bin = occupied[(seed >>> 0) % occupied.length]!;
    const {name} = data.study.attribute;
    const unit = distributionUnit(data.study);
    const interval = `from ${distributionValue(bin.lower)} ${unit} up to ${distributionValue(bin.upper)} ${unit}, ${bin.upperClosed ? 'including' : 'excluding'} the upper endpoint`;
    return <>
        <p>How many observations of {name} are {interval}? Explain how the bar and its endpoints give your count.</p>
        <NumericalConstructionPlot data={data} plot="histogram" isSolutionView given />
        <p>Every bin includes its lower endpoint. Only the last bin includes its upper endpoint.</p>
        {solved && <WorkedAnswer>
            <p>The bin {interval}, rises to <strong>{bin.count}</strong> on the frequency axis.</p>
            <p>That is the number of {name} values in the stated interval. A value at the lower end goes in this bin.</p>
        </WorkedAnswer>}
    </>;
}

function BoxReading({data, solved}: {data: NumericalDataProblem; solved: boolean}) {
    const {quartiles, median, iqr} = data.summary;
    const unit = distributionUnit(data.study), {name} = data.study.attribute;
    const coincident = iqr.numerator === 0;
    const constant = data.frequencies.length === 1;
    const middle = distributionValue(median.value);
    return <>
        {coincident
            ? <p>The box edges and median line coincide at the marked position. Read the lower quartile, median and upper quartile from the scale.
                Explain what those values tell you about the middle half of the {name} values.</p>
            : <p>Read the median and the two edges of the box. Explain what these values tell you about the middle half of the {name} values.</p>}
        <NumericalConstructionPlot data={data} plot="box-plot" isSolutionView given showCoincidentBoxGuide={coincident} />
        {solved && <WorkedAnswer>
            {coincident ? <>
                <p>The box has zero width. The lower quartile, median and upper quartile all equal <strong>{middle} {unit}</strong>.</p>
                {constant
                    ? <p>The whisker ends also coincide at this value. The minimum and maximum are equal, so every observation, including the middle half, has the same value.</p>
                    : <p>The middle half of the ordered observations is at this value. The whisker ends still mark the minimum and maximum.</p>}
            </> : <>
                <p>The line inside the box gives the median <strong>{middle} {unit}</strong>.</p>
                <p>The box runs from <strong>{distributionValue(quartiles.q1)} to {distributionValue(quartiles.q3)} {unit}</strong>, the lower and upper quartiles. Those cut points bound the middle half in the ordered data. Records tied at a boundary can have the same value inside and outside that middle group.</p>
            </>}
        </WorkedAnswer>}
    </>;
}

export function ReadDistributionPlotCore({config, payload}: {config: ReadDistributionPlotViewConfig; payload: Payload}) {
    const {problem: {data}, isSolutionView: solved, seed} = payload;
    if (!isNumericalDataProblem(data)) throw new ViewValidationError(id, 'Expected observed numerical values and their complete displays.');
    return <ExerciseCard title={config.plot === 'histogram' ? 'Read a histogram' : 'Read a box plot'}>
        <p>Observations from {data.study.populationName}.</p>
        {config.plot === 'histogram' ? <HistogramReading data={data} solved={solved} seed={seed} /> : <BoxReading data={data} solved={solved} />}
    </ExerciseCard>;
}

const View = withConfig(ReadDistributionPlotViewSchema, ReadDistributionPlotCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
