import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FunctionGraphsProblem} from '../../../types/problems.ts';
import type {FunctionPoint} from '../../../types/grade-08-functions-statistics.ts';
import {affineRule} from '../../../types/problem-guards/grade-08-functions-statistics.ts';
import {FunctionGraphsGeneratorSchema, type FunctionGraphsGeneratorConfig} from './spec.ts';

const generatorId = 'function-graphs';
const randomInt = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));

export class FunctionGraphsGenerator implements ProblemGenerator<FunctionGraphsProblem, FunctionGraphsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = FunctionGraphsGeneratorSchema;

    generate(config: FunctionGraphsGeneratorConfig): ProblemStub<FunctionGraphsProblem> {
        validateConfigFields(generatorId, config, ['relation']);
        const {relation} = config;
        if (!relation || !['affine', 'quadratic', 'piecewise'].includes(relation)) {
            throw new GeneratorValidationError(generatorId, 'Choose a supported relation.');
        }
        const startingHeight = randomInt(1, 5);
        const factor = randomInt(1, 3);
        if (relation === 'affine') {
            const slope = randomInt(-3, 3);
            return {data: {kind: 'function-graphs', relation: {
                kind: 'affine', rule: affineRule(slope, startingHeight, [-2, 0, 2, 4])
            }}};
        }
        if (relation === 'quadratic') {
            const first = randomInt(0, 2);
            const point = (x: number) => ({x, y: factor * x ** 2});
            return {data: {kind: 'function-graphs', relation: {
                kind: 'quadratic', factor,
                points: [point(first), point(first + 1), point(first + 2)],
                firstRate: factor * (2 * first + 1), secondRate: factor * (2 * first + 3)
            }}};
        }

        const rise = randomInt(2, 5);
        const fall = randomInt(1, 4);
        const ascending = randomInt(0, 1) === 1;
        const first: FunctionPoint = {x: 0, y: startingHeight};
        const second: FunctionPoint = {x: 2, y: startingHeight + (ascending ? rise : -fall)};
        const third: FunctionPoint = {x: 4, y: second.y};
        const fourth: FunctionPoint = {x: 7, y: third.y + (ascending ? -fall : rise)};
        return {data: {kind: 'function-graphs', relation: {kind: 'piecewise', segments: [
            {start: first, end: second, form: 'straight', direction: ascending ? 'increasing' : 'decreasing'},
            {start: second, end: third, form: 'straight', direction: 'constant'},
            {start: third, end: fourth, form: 'curved', control: {x: 5.5, y: third.y},
                direction: ascending ? 'decreasing' : 'increasing'}
        ]}}};
    }
}

export default new FunctionGraphsGenerator();
