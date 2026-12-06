import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FunctionGraphsProblem} from '../../../types/problems.ts';
import type {FunctionPoint, FunctionSegment} from '../../../types/functions-and-bivariate-statistics.ts';
import {affineRule} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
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

        const moving = randomInt(0, 1) === 0 ? ['increasing', 'decreasing'] as const : ['decreasing', 'increasing'] as const;
        const directions: FunctionSegment['direction'][] = [...moving];
        directions.splice(randomInt(0, directions.length), 0, 'constant');
        const curved = moving[randomInt(0, 1)];
        const segments: FunctionSegment[] = [];
        let start: FunctionPoint = {x: 0, y: startingHeight};
        for (const direction of directions) {
            const end = {x: start.x + randomInt(2, 4), y: start.y + (direction === 'constant'
                ? 0
                : randomInt(2, 5) * (direction === 'increasing' ? 1 : -1))};
            const shape = direction === curved
                ? {form: 'curved' as const, control: {x: (start.x + end.x) / 2, y: randomInt(0, 1) === 0 ? start.y : end.y}}
                : {form: 'straight' as const};
            segments.push({start, end, direction, ...shape});
            start = end;
        }
        return {data: {kind: 'function-graphs', relation: {kind: 'piecewise', segments}}};
    }
}

export default new FunctionGraphsGenerator();
