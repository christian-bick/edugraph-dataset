import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {EverydayChanceCaseProblem} from '../../../types/everyday-chance-case.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {drawChanceOption as pick} from '../chance-process-domain.ts';
import {EverydayChanceCasesGeneratorSchema, type EverydayChanceCasesGeneratorConfig as Config} from './spec.ts';

const id = 'everyday-chance-cases';
const outcomes = (labels: readonly string[]) => labels.map((label, index) => ({id: String(index), label}));
const event = (name: string, selected: readonly number[]) => ({name, outcomeIds: selected.map(String)});

const trials = [
    {
        apparatus: 'wheel',
        context: 'An activity club uses this wheel. The fixed pointer determines which label is recorded.',
        trial: 'one spin of the club wheel',
        labels: ['Blue', 'Red', 'Green', 'Yellow'],
        events: [['landing on red or yellow', [1, 3]], ['landing on blue', [0]], ['landing on blue or green', [0, 2]]]
    },
    {
        apparatus: 'cards',
        context: 'A library uses these cards. They have identical backs and are mixed face down. Any card used goes back into the set.',
        trial: 'drawing one card after mixing',
        labels: ['Fox', 'Owl', 'Hare', 'Otter', 'Sparrow'],
        events: [['drawing a bird', [1, 4]], ['drawing a mammal', [0, 2, 3]], ['drawing an otter', [3]]]
    },
    {
        apparatus: 'device',
        context: 'A game device uses the same program every time. Each available number is equally likely.',
        trial: 'one run of the number display',
        labels: ['1', '2', '3', '4', '5'],
        events: [['displaying an even number', [1, 3]], ['displaying a number above 3', [3, 4]], ['displaying an odd number', [0, 2, 4]]]
    },
    {
        apparatus: 'tokens',
        context: 'A market raffle uses these tokens in an opaque bag. The tokens feel alike, and any token used goes back in the bag.',
        trial: 'drawing one token from the mixed bag',
        labels: ['Star', 'Circle', 'Square', 'Triangle'],
        events: [['drawing a circle', [1]], ['drawing a triangle or square', [2, 3]], ['drawing a star or triangle', [0, 3]]]
    }
] as const;

const bulletins = [
    {
        source: 'Park weather bulletin',
        subjects: ['Riverside Park', 'Cedar Gardens', 'Hilltop Field', 'North Lake'],
        intervals: ['Saturday, noon to 6 p.m.', 'Sunday, 8 a.m. to noon', 'Monday, 6 p.m. to midnight'],
        context: 'Each observation classifies the weather at the named place during the entire forecast period.',
        trial: 'checking one forecast period at the named place',
        labels: ['No rain', 'Light rain only', 'Heavy rain at some point'],
        event: ['rain falling during the forecast period', [1, 2]]
    },
    {
        source: 'Bus service bulletin',
        subjects: ['the Route 2 bus at Park Gate', 'the Route 7 bus at City Hall', 'the Route 9 bus at the library'],
        intervals: ['the 8 a.m. scheduled arrival on Friday', 'the 5 p.m. scheduled arrival on Tuesday', 'the noon scheduled arrival on Saturday'],
        context: 'Compare the bus arrival with the time on its schedule for one named trip.',
        trial: 'observing the arrival of one scheduled bus',
        labels: ['On time or early', 'Less than five minutes late', 'At least five minutes late'],
        event: ['arriving at least five minutes late', [2]]
    },
    {
        source: 'Neighborhood sports bulletin',
        subjects: ['the Northside team', 'the River Club team', 'the Central School team'],
        intervals: ['this Saturday’s match', 'the next Sunday league match', 'Friday’s evening match'],
        context: 'A match ends with a win, draw, or loss for the named team.',
        trial: 'observing the outcome of one match for the named team',
        labels: ['Win', 'Draw', 'Loss'],
        event: ['the named team winning the match', [0]]
    }
] as const;

export class EverydayChanceCasesGenerator implements ProblemGenerator<EverydayChanceCaseProblem, Config> {
    type: AbstractProblem['type'] = 'statistics';
    schema = EverydayChanceCasesGeneratorSchema;

    generate(config: Config): ProblemStub<EverydayChanceCaseProblem> {
        validateConfigFields(id, config, ['profile']);
        if (config.profile === 'experiment') {
            const trial = pick(trials), [name, selected] = pick(trial.events as readonly (readonly [string, readonly number[]])[]);
            const start = pick([0, 1, 2, 3]);
            const choices = outcomes(trial.labels);
            const rotated = [...choices.slice(start), ...choices.slice(0, start)];
            return {data: {
                kind: 'everyday-chance-case', apparatus: trial.apparatus, context: trial.context, trial: trial.trial,
                outcomes: rotated, event: event(name, selected),
                report: {source: 'Activity club notice', subject: trial.trial, interval: 'the next trial', percent: selected.length * 100 / trial.labels.length}
            }};
        }
        if (config.profile !== 'report') throw new GeneratorValidationError(id, 'Choose an experiment or a chance report.');
        const story = pick(bulletins);
        return {data: {
            kind: 'everyday-chance-case', context: story.context, trial: story.trial,
            outcomes: outcomes(story.labels), event: event(story.event[0], story.event[1]),
            report: {source: story.source, subject: pick(story.subjects as readonly string[]),
                interval: pick(story.intervals), percent: pick([15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80])}
        }};
    }
}
