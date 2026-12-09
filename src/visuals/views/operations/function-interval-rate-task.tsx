import type {FunctionIntervalRateProblem} from '../../../types/function-interval-rate-problems.ts';
import {CoordinatePlot, equationText, ExerciseCard, NumberPairsTable, WorkedAnswer} from '../quantitative-display.tsx';

export function FunctionIntervalRateTask({data, answer, mode, presentation}: {
    data: FunctionIntervalRateProblem; answer: boolean; mode: 'Calculate' | 'Interpret' | 'Estimate'; presentation?: 'formula' | 'table';
}) {
    const {firstInput, lastInput, vertexInput, vertexOutput, factor, linearSlope, table, rate, estimateTolerance} = data;
    const first = table[firstInput]!, last = table[lastInput]!;
    const curve = Array.from({length: 91}, (_, i) => {
        const x = (lastInput + 1) * i / 90;
        return {x, y: vertexOutput + (linearSlope === null ? factor * (x - vertexInput) ** 2 : linearSlope * x)};
    });
    const firstHeight = Number(first.y.toFixed(2)), lastHeight = Number(last.y.toFixed(2));
    return <ExerciseCard title={mode === 'Interpret' ? 'Interpret an average rate of change'
        : mode === 'Estimate' ? 'Estimate an average rate of change' : 'Find an average rate of change'}>
        <p>A tank changes volume during an experiment. V(t) is its water volume in liters at time t in minutes.</p>
        {mode === 'Estimate'
            ? <CoordinatePlot line={curve} scalePoints={curve} markedEndpoints={[first, last]} xLabel="Time (minutes)" yLabel="Water (liters)" />
            : presentation === 'table'
                ? <NumberPairsTable points={table.filter(point => point.x >= firstInput && (point.x % 2 === firstInput % 2) && point.x <= lastInput)}
                    xLabel="Time (minutes)" yLabel="V(t) (liters)" />
                : <p>V(t) = {linearSlope === null ? `${vertexOutput} + ${factor}(t − ${vertexInput})²`
                    : equationText(linearSlope, vertexOutput).replace('x', 't')} for 0 ≤ t ≤ {lastInput + 1}.</p>}
        <p>Use the interval from {firstInput} to {lastInput} minutes.
            {mode === 'Interpret' ? ' Find and interpret the average rate, including its direction and units.'
                : mode === 'Estimate' ? ' Estimate the average rate from the graph and round to the nearest tenth of a liter per minute.'
                    : ' Calculate the average rate exactly.'}</p>
        {answer && <WorkedAnswer>
            <p>{mode === 'Estimate' ? 'The marked heights on the graph are about' : 'The endpoint values are'}
                {' '}{firstHeight} L at {firstInput} min and {lastHeight} L at {lastInput} min.</p>
            <p>Average rate = ({lastHeight} − {firstHeight})/({lastInput} − {firstInput})
                {' '}{mode === 'Estimate' ? `≈ ${rate.toFixed(1)}` : `= ${rate}`} L/min.</p>
            {mode === 'Estimate' && <p>Use the spacing of the volume ticks to estimate comparable heights.
                Small differences in both readings can change the rounded estimate by about {estimateTolerance} L/min.</p>}
            {mode === 'Interpret' && <p>{rate === 0
                ? 'The tank ends with the same volume as it began with on this interval, so the net change per minute is zero.'
                : `Across this interval, the tank has a net ${rate < 0 ? 'decrease' : 'increase'} of ${Math.abs(rate)} liters per minute on average.`}</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}
