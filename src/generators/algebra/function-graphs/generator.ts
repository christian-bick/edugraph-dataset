import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FunctionGraphsProblem} from '../../../types/problems.ts';
import type {FunctionPoint, FunctionSegment, HighSchoolFunctionGraphEvidence} from '../../../types/functions-and-bivariate-statistics.ts';
import {affineRule} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {FunctionGraphsGeneratorSchema, type FunctionGraphsGeneratorConfig} from './spec.ts';

const generatorId = 'function-graphs';
const randomInt = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));

function highSchoolEvidence(relation: 'lookup' | 'notation-context' | 'context-domain' | 'even' | 'odd'): HighSchoolFunctionGraphEvidence {
    if (relation === 'lookup') {
        const slope = randomInt(1, 4) * (random() < 0.5 ? -1 : 1);
        const intercept = randomInt(-6, 8);
        const start = randomInt(-4, 1);
        const input = [start, start + 2, start + 4, start + 6];
        const inDomain = random() >= 0.3;
        const asked = inDomain ? input[randomInt(0, 3)]! : start + 2 * randomInt(0, 2) + 1;
        return {kind: 'lookup', rule: affineRule(slope, intercept, input), asked, inDomain};
    }
    if (relation === 'notation-context') {
        const time = randomInt(2, 9);
        const degreesPerHour = randomInt(1, 4);
        return {kind: relation, time, degrees: time * degreesPerHour + randomInt(7, 17)};
    }
    if (relation === 'context-domain') {
        const context = random() < 0.5 ? 'engines' : 'tank';
        const upper = randomInt(4, 8);
        const factor = randomInt(2, 6);
        const points = Array.from({length: upper + 1}, (_, x) => ({x, y: context === 'tank' ? factor * (upper - x) : factor * x}));
        return {kind: relation, context, points};
    }
    return {kind: 'parity', property: random() < 0.75 ? relation : 'neither', expected: relation,
        factor: randomInt(1, 4), constant: randomInt(1, 8)};
}

export class FunctionGraphsGenerator implements ProblemGenerator<FunctionGraphsProblem, FunctionGraphsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = FunctionGraphsGeneratorSchema;

    generate(config: FunctionGraphsGeneratorConfig): ProblemStub<FunctionGraphsProblem> {
        validateConfigFields(generatorId, config, ['relation']);
        const {relation} = config;
        if (!relation) {
            throw new GeneratorValidationError(generatorId, 'Choose a supported relation.');
        }
        if (relation === 'lookup' || relation === 'notation-context' || relation === 'context-domain'
            || relation === 'even' || relation === 'odd') {
            return {data: {kind: 'function-graphs', relation: highSchoolEvidence(relation)}};
        }
        if (relation !== 'affine' && relation !== 'quadratic' && relation !== 'piecewise') {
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
