import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {BivariateCategoricalDataProblem} from '../../../types/problems.ts';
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

const matrices = [
    [[6, 2], [3, 5]],
    [[2, 6], [5, 3]],
    [[4, 4], [3, 3]],
    [[2, 4], [3, 6]]
] as const;

export class BivariateCategoricalDataGenerator implements ProblemGenerator<BivariateCategoricalDataProblem, BivariateCategoricalDataGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = BivariateCategoricalDataGeneratorSchema;

    generate(config: BivariateCategoricalDataGeneratorConfig): ProblemStub<BivariateCategoricalDataProblem> {
        validateConfigFields(generatorId, config, ['measure']);
        const {measure} = config;
        if (!measure || !['counts', 'relative', 'conditional'].includes(measure)) {
            throw new GeneratorValidationError(generatorId, 'Choose a supported measure.');
        }
        const frame = frames[randomInt(0, frames.length - 1)]!;
        const template = matrices[randomInt(0, matrices.length - 1)]!;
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
        return {data: {
            kind: 'bivariate-categorical-data', measure, row: frame.row, column: frame.column,
            subjects, counts, rowTotals, columnTotals, total: subjects.length,
            conditional: {orientation, numerators, denominators,
                differs: numerators[0] * denominators[1] !== numerators[1] * denominators[0]}
        }};
    }
}

export default new BivariateCategoricalDataGenerator();
