import {validateConfigFields, GeneratorValidationError} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {MeasurementBenchmarkProblem, MeasurementBenchmarkRange} from '../../../types/measurement-benchmarks.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {type MeasurementBenchmarksGeneratorConfig, MeasurementBenchmarksGeneratorSchema} from './spec.ts';

type Scenario = Readonly<{
    small: MeasurementBenchmarkRange; near: MeasurementBenchmarkRange; large: MeasurementBenchmarkRange;
    reference: MeasurementBenchmarkRange; description: string; factor: number;
    claims: readonly [plausible: number, excessive: number];
}>;
const range = (name: string, low: number, high: number): MeasurementBenchmarkRange => ({name, low, high});
const cases: Record<MeasurementBenchmarkProblem['unit'], readonly Scenario[]> = {
    m: [
        {small: range('the length of a pencil', 0.1, 0.2), near: range('the height of a low kitchen counter', 0.85, 1.05), large: range('the length of a city bus', 10, 14),
            reference: range('the height of an ordinary interior door', 1.9, 2.2),
            description: 'A stair tower is about six times as tall as its interior door.', factor: 6, claims: [12.5, 18.5]},
        {small: range('the width of a finger', 0.01, 0.025), near: range('the width of a small desk', 0.8, 1.1), large: range('the length of a short teaching pool', 11, 16),
            reference: range('the width of one small desk', 0.8, 1.1),
            description: 'Fifteen similar small desks stand side by side without gaps. The width of each desk extends along the row. Consider the length of the row.',
            factor: 15, claims: [14.5, 19.5]}
    ],
    min: [
        {small: range('the time for one blink', 0.002, 0.01), near: range('one turn of the second hand on a clock', 1, 1), large: range('one school lesson', 40, 60),
            reference: range('one short classroom warm-up activity', 3.8, 6.1),
            description: 'A class works through six similar warm-up activities, one after another.', factor: 6, claims: [29.5, 49.5]},
        {small: range('the time to clap once', 0.01, 0.03), near: range('the time to give a short introduction to the class', 0.75, 1.25), large: range('the time for a school assembly', 30, 50),
            reference: range('one brief group report', 5.6, 9.4),
            description: 'Four groups give similar brief reports about their projects, one after another.', factor: 4, claims: [30.5, 56.5]}
    ],
    kg: [
        {small: range('the mass of one paper clip', 0.001, 0.003), near: range('the mass of a large hardback textbook', 0.8, 1.3), large: range('the mass of an adult bicycle', 10, 18),
            reference: range('one loaded school bag', 3, 5),
            description: 'Three similar loaded school bags are placed on a scale together.', factor: 3, claims: [12.5, 18.5]},
        {small: range('the mass of a sheet of paper', 0.004, 0.008), near: range('the mass of water in a full one-litre bottle', 0.98, 1.02), large: range('the mass of a large loaded travel suitcase', 14, 19),
            reference: range('the water inside a full one-litre bottle', 0.98, 1.02),
            description: 'A tub contains all the water from twelve full one-litre bottles. Consider the total mass of the water.',
            factor: 12, claims: [12.2, 18.5]}
    ],
    L: [
        {small: range('the capacity of a teaspoon', 0.004, 0.007), near: range('the capacity of a large sports water bottle', 0.75, 1.1), large: range('the capacity of a large mop bucket', 12, 18),
            reference: range('one garden watering can', 5, 7),
            description: 'Two similar garden watering cans are filled to the top. Consider the total volume of water in both cans.',
            factor: 2, claims: [12.5, 17.5]},
        {small: range('the capacity of a small medicine spoon', 0.004, 0.02), near: range('the capacity of a medium kitchen measuring jug', 0.8, 1.2), large: range('the capacity of a large stockpot', 11, 16),
            reference: range('one large kitchen jug', 1.8, 2.2),
            description: 'A tub holds the water from six full large kitchen jugs.', factor: 6, claims: [12.5, 18.5]}
    ]
};

const rounded = (value: number) => Number(value.toFixed(5));

export class MeasurementBenchmarksGenerator implements ProblemGenerator<MeasurementBenchmarkProblem, MeasurementBenchmarksGeneratorConfig> {
    type = 'measurement' as const;
    schema = MeasurementBenchmarksGeneratorSchema;

    generate(config: MeasurementBenchmarksGeneratorConfig): ProblemStub<MeasurementBenchmarkProblem> {
        validateConfigFields('measurement-benchmarks', config, ['unit']);
        const {unit} = config;
        if (!unit) throw new GeneratorValidationError('measurement-benchmarks', 'Choose the stated benchmark scale.');
        const catalog = cases[unit];
        const {small, near, large, claims, ...comparison} = catalog[Math.floor(random() * catalog.length)]!;
        const {reference, factor} = comparison;
        const lower = rounded(reference.low * factor), upper = rounded(reference.high * factor);
        const choices = [[near, small, large], [large, near, small], [small, large, near]] as const;
        const alternatives = choices[Math.floor(random() * choices.length)]!;
        const claimed = claims[random() < 0.5 ? 0 : 1];
        return {data: {unit, alternatives, representative: near, comparison: {...comparison, claimed, lower, upper}}};
    }
}
