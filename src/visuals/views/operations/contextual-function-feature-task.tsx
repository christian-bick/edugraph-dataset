import type {ContextualFunctionGraphProblem} from '../../../types/contextual-function-graph-problems.ts';
import {CoordinatePlot, ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

const decimal = (n: number) => Number(n.toFixed(3));

export function ContextualFunctionFeatureTask({mode, data, answer, presentation = 'graph'}: {
    mode: 'Read' | 'Sketch'; data: ContextualFunctionGraphProblem; answer: boolean; presentation?: 'graph' | 'table';
}) {
    const {feature, points, start, cutoff, rise, level, closesAt, repeats} = data;
    const extremum = level + rise * cutoff;
    const period = 2 * cutoff;
    const graph = feature === 'end' ? Array.from({length: 97}, (_, i) => {
        const x = closesAt * i / 96;
        return {x, y: level + rise * 2 ** -x};
    }) : points;
    const reading = {
        zero: 'When is the output zero? What does that mean for the water level at that time?',
        initial: 'What is the output at time 0? Explain its meaning or use the domain to explain why it is unavailable.',
        monotonicity: 'Over which times does the water level rise? Over which times does it fall?',
        sign: 'When is the output negative, zero and positive? Explain what each sign means.',
        extremum: 'What is the greatest output during the recorded interval and when does it occur? Interpret it.',
        symmetry: 'Find two different times the same distance from the central peak. Explain what happens to the water level at such times.',
        end: 'What level would the model approach if the experiment continued indefinitely? Explain using the pattern that continues beyond this display.',
        period: 'What is the shortest positive time for the entire pattern to repeat? Explain what repeats in the water level.'
    };
    const sketch = {
        zero: `The water level crosses the reference level at exactly ${cutoff} minutes, after starting below it.`,
        initial: start === 0 ? `At time zero the level is ${level} cm relative to the reference, so show that point on the vertical axis.`
            : `The model starts at time ${start} minute and gives ${level} cm relative to the reference then. It has no value at time zero.`,
        monotonicity: `The water rises until ${cutoff} minutes and falls after that through minute ${closesAt}.`,
        sign: `The level is below the reference before ${cutoff} minutes, equals the reference at that time, and stays above it through minute ${closesAt}.`,
        extremum: `The greatest level is ${extremum} cm relative to the reference, reached at ${cutoff} minutes.`,
        symmetry: `The peak occurs at ${cutoff} minutes. At equal times before and after that peak the level is the same.`,
        end: `The level starts ${rise} cm above ${level} cm relative to the reference. The remaining distance to that level halves every minute and tends to zero.`,
        period: `The level rises from a low of ${level} cm to a high of ${extremum} cm in ${cutoff} minutes, then falls back in the same time. This pattern repeats indefinitely.`
    };
    const explanation = {
        zero: `D(${cutoff}) = 0. At ${cutoff} minutes the water level equals the reference level.`,
        initial: start === 0 ? `D(0) = ${level}. The starting level is ${level} cm relative to the reference.`
            : `The first admissible time is ${start} minute. Zero is outside the domain, so D(0) has no value in this model.`,
        monotonicity: `From 0 to ${cutoff} minutes the deviations rise. From ${cutoff} to ${closesAt} minutes they fall. The actual level changes in the same direction as its deviation.`,
        sign: `D(t) is negative for 0 ≤ t < ${cutoff}, zero at ${cutoff}, and positive for ${cutoff} < t ≤ ${closesAt}. These mean below, at and above the reference level.`,
        extremum: `The maximum is D(${cutoff}) = ${extremum}. At ${cutoff} minutes, the level is ${extremum} cm relative to the reference.`,
        symmetry: `The times ${cutoff - 1} and ${cutoff + 1} have the same output, ${extremum - rise}. At any two admissible times equally far from ${cutoff} minutes, the water levels coincide.`,
        end: `Each minute halves the excess over ${level} cm relative to the reference, so the excess tends to zero. The deviation D(t) approaches ${level} cm as t grows.`,
        period: `Two successive low points occur at 0 and ${period} minutes, and the same rising then falling pattern occurs again. The full water-level pattern repeats every ${period} minutes.`
    };
    const plot = <CoordinatePlot line={graph} scalePoints={graph} xLabel="Time since start (minutes)" yLabel="Deviation (cm)" />;
    return <ExerciseCard title={mode === 'Read' ? 'Interpret a contextual feature' : 'Sketch a contextual function'}>
        <p>D(t) is the water level minus a fixed reference level, in centimeters, t minutes after an experiment begins.</p>
        {mode === 'Read' ? <>
            {feature === 'end' ? <p>The excess above a fixed equilibrium halves each minute. The model extends to all t ≥ 0.</p>
                : repeats ? <p>The entire pattern continues to repeat beyond the window.</p>
                    : <p>The model covers the continuous interval {start} ≤ t ≤ {closesAt}, with straight line segments between consecutive values.</p>}
            {presentation === 'table' ? <table className="w-full text-center tabular-nums">
                <thead><tr><th>t (min)</th>{points.map(p => <th key={p.x}>{p.x}</th>)}</tr></thead>
                <tbody><tr><th>D(t) (cm)</th>{points.map(p => <td key={p.x}>{decimal(p.y)}</td>)}</tr></tbody>
            </table> : plot}
            <p>{reading[feature]}</p>
        </> : <>
            <p>{sketch[feature]}</p>
            <p>{feature === 'end' || repeats ? 'Show a labeled window long enough to make the stated behavior clear.'
                : `Sketch a possible graph for ${start} ≤ t ≤ ${closesAt}.`}
                {' '}Label both quantities and mark the required feature.</p>
        </>}
        {answer && <WorkedAnswer>
            {mode === 'Sketch' && plot}
            <p>{explanation[feature]}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
