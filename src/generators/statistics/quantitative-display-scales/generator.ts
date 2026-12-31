import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {QuantitativeDisplayProblem} from '../../../types/problems.ts';
import {QuantitativeDisplayScalesGeneratorSchema, type QuantitativeDisplayScalesGeneratorConfig} from './spec.ts';

const generatorId = 'quantitative-display-scales';
const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;

const frequencies = [
    {quantity: 'Survey responses by travel mode', unit: 'responses', names: ['Walk', 'Bicycle', 'Bus']},
    {quantity: 'Library visits by day', unit: 'visits', names: ['Monday', 'Tuesday', 'Wednesday']},
    {quantity: 'Ballots by proposal', unit: 'votes', names: ['Garden', 'Playground', 'Footpath']}
] as const;

const measurements = [
    {quantity: 'Clock time after noon', unit: 'minutes', names: ['Start', 'Checkpoint', 'Finish'], sign: 1},
    {quantity: 'Water in a tank', unit: 'litres', names: ['Initial level', 'First fill', 'Final fill'], sign: 1},
    {quantity: 'Temperature in a warming chamber', unit: '°C', names: ['Initial reading', 'Second reading', 'Final reading'], sign: -1},
    {quantity: 'Elevation above sea level', unit: 'metres', names: ['Trailhead', 'Rest stop', 'Summit'], sign: -1}
] as const;

/** Reorder choices independently of which answer satisfies the stated criterion. */
function shuffle<T>(values: T[]): T[] {
    for (let i = values.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [values[i], values[j]] = [values[j]!, values[i]!];
    }
    return values;
}

function makeBarBaselineComparison(): QuantitativeDisplayProblem {
    const {quantity, unit, names: [first, second, third]} = pick(frequencies);
    const increment = pick([2, 4, 5, 10]);
    const truncatedIntervals = pick([4, 5, 6]);
    const truncatedReference = truncatedIntervals * increment;
    const runnerUp = truncatedReference + pick([2, 3]) * increment;
    const leader = runnerUp + pick([1, 2]);
    const [a, b, c] = shuffle([truncatedReference + increment, runnerUp, leader]);
    return {
        display: 'bar-graph', feature: 'reference', quantity, unit,
        data: [{name: first, value: a!}, {name: second, value: b!}, {name: third, value: c!}],
        reference: 0, truncatedReference, increment, alternateIncrement: 2 * increment,
        intervals: truncatedIntervals + 5, incrementChoices: [Math.floor(increment / 2), increment, 2 * increment],
        referenceChoices: [0, truncatedReference]
    };
}

export class QuantitativeDisplayScalesGenerator implements ProblemGenerator<QuantitativeDisplayProblem, QuantitativeDisplayScalesGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = QuantitativeDisplayScalesGeneratorSchema;

    generate(config: QuantitativeDisplayScalesGeneratorConfig): ProblemStub<QuantitativeDisplayProblem> {
        validateConfigFields(generatorId, config, ['display', 'feature']);
        const {display, feature} = config;
        if (display !== 'coordinate-axis' && display !== 'bar-graph') {
            throw new GeneratorValidationError(generatorId, 'Expected a coordinate axis or a frequency bar graph.');
        }
        if (feature === 'compare-baselines') {
            if (display !== 'bar-graph') {
                throw new GeneratorValidationError(generatorId, 'Expected a bar graph for paired baselines.');
            }
            return {data: makeBarBaselineComparison()};
        }
        if (feature !== 'increment' && feature !== 'reference') {
            throw new GeneratorValidationError(generatorId, 'Expected an increment or a reference value.');
        }
        const context = display === 'bar-graph' ? pick(frequencies) : pick(measurements);
        const increment = pick([2, 4, 8, 10, 20]);
        const intervals = pick([6, 7, 8, 9, 10]);
        const reference = 'sign' in context ? context.sign * 2 * increment : 0;
        const halfTick = increment / 2;
        // The largest offset exceeds half the available scale and leaves two intervals below
        // the top, so both a coarser scale and a shifted reference can still show all marks.
        const highest = reference + (intervals - 2) * increment - pick([0, halfTick]);
        const middle = reference + pick([2, 3]) * increment;
        const values = display === 'bar-graph'
            ? shuffle([2 * increment, Math.max(middle, 2 * increment + halfTick), highest])
            : [reference, middle, highest];
        const [first, second, third] = context.names;
        const data = [
            {name: first, value: values[0]!},
            {name: second, value: values[1]!},
            {name: third, value: values[2]!}
        ] as const;
        const alternateIncrement = increment * 2;
        const extraChoice = increment > 2 && random() < 0.5 ? Math.floor(increment / 4) : increment * 3;
        const incrementChoices = shuffle([halfTick, increment, alternateIncrement, extraChoice]);
        const referenceChoices = display === 'bar-graph'
            ? shuffle([reference, increment, 2 * increment])
            : shuffle([reference - 2 * increment, reference - increment, reference]);
        return {data: {display, feature, quantity: context.quantity, unit: context.unit, data,
            reference, increment, alternateIncrement, intervals, incrementChoices, referenceChoices}};
    }
}

export default new QuantitativeDisplayScalesGenerator();
