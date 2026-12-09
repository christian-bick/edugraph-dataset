import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {BivariateCategoricalDataProblem} from '../../../types/problems.ts';
import {categoricalEventSample} from '../../../types/problem-guards/categorical-event-sample.ts';
import {compareSignedRationals, makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {BivariateCategoricalDataGeneratorSchema, type BivariateCategoricalDataGeneratorConfig} from './spec.ts';

const generatorId = 'bivariate-categorical-data';
const randomInt = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));

const frames = [
    {row: {name: 'School-night curfew', levels: ['Has curfew', 'No curfew']},
        column: {name: 'Chores at home', levels: ['Has chores', 'No chores']}},
    {row: {name: 'Library card', levels: ['Has card', 'No card']},
        column: {name: 'Borrowed this month', levels: ['Borrowed', 'Did not borrow']}},
    {row: {name: 'Travel method', levels: ['Walks', 'Rides']},
        column: {name: 'Arrival', levels: ['Before bell', 'After bell']}}
] as const;

function drawCounts() {
    if (randomInt(0, 1) === 0) {
        // Independently vary group sizes while keeping exactly equal rates.
        const left = randomInt(1, 3), right = randomInt(1, 3);
        const firstSize = randomInt(1, 3), secondSize = randomInt(1, 3);
        return [[firstSize * left, firstSize * right], [secondSize * left, secondSize * right]] as const;
    }

    // Opposite majorities yield genuinely unequal conditional proportions.
    const leftMajority = [randomInt(4, 8), randomInt(1, 3)] as const;
    const rightMajority = [randomInt(1, 3), randomInt(4, 8)] as const;
    return randomInt(0, 1) === 0 ? [leftMajority, rightMajority] as const : [rightMajority, leftMajority] as const;
}

export class BivariateCategoricalDataGenerator implements ProblemGenerator<BivariateCategoricalDataProblem, BivariateCategoricalDataGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = BivariateCategoricalDataGeneratorSchema;

    generate(config: BivariateCategoricalDataGeneratorConfig): ProblemStub<BivariateCategoricalDataProblem> {
        validateConfigFields(generatorId, config, ['measure']);
        const {measure} = config;
        const event = measure === 'independence' || measure === 'conditional-estimate';
        if (!event && measure !== 'counts' && measure !== 'relative' && measure !== 'conditional') {
            throw new GeneratorValidationError(generatorId, 'Choose a supported measure.');
        }
        const frame = frames[randomInt(0, frames.length - 1)]!;
        const template = drawCounts();
        const transpose = randomInt(0, 1) === 1;
        const counts = transpose
            ? [[template[0][0], template[1][0]], [template[0][1], template[1][1]]] as const
            : template;
        const rowTotals = [counts[0][0] + counts[0][1], counts[1][0] + counts[1][1]] as const;
        const columnTotals = [counts[0][0] + counts[1][0], counts[0][1] + counts[1][1]] as const;
        const subjects: (readonly [0 | 1, 0 | 1])[] = [];
        for (const row of [0, 1] as const) {
            for (const column of [0, 1] as const) {
                for (let index = 0; index < counts[row][column]; index++) subjects.push([row, column]);
            }
        }
        // Fisher–Yates makes the learner tally the paired observations themselves.
        for (let index = subjects.length - 1; index > 0; index--) {
            const other = randomInt(0, index);
            [subjects[index], subjects[other]] = [subjects[other]!, subjects[index]!];
        }
        const orientation = randomInt(0, 1) === 1 ? 'row' : 'column';
        const numerators = orientation === 'row' ? [counts[0][0], counts[1][0]] as const : counts[0];
        const denominators = orientation === 'row' ? rowTotals : columnTotals;
        const proportions = [makeSignedRational(numerators[0], denominators[0]), makeSignedRational(numerators[1], denominators[1])] as const;
        const data: BivariateCategoricalDataProblem = {
            kind: 'bivariate-categorical-data', measure: event ? 'counts' : measure, row: frame.row, column: frame.column,
            subjects, counts, rowTotals, columnTotals, total: subjects.length,
            conditional: {orientation, numerators, denominators, proportions,
                differs: compareSignedRationals(proportions[0], proportions[1]) !== 0}
        };
        if (!event) return {data};
        const group = randomInt(0,1) === 0 ? 0 : 1;
        return {data:{...data,eventSample:categoricalEventSample(data,group)}};
    }
}

export default new BivariateCategoricalDataGenerator();
