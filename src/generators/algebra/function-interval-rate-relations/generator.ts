import {validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {FunctionIntervalRateProblem} from '../../../types/function-interval-rate-problems.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {FunctionIntervalRateRelationsGeneratorSchema, type FunctionIntervalRateRelationsGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));

export class FunctionIntervalRateRelationsGenerator implements ProblemGenerator<FunctionIntervalRateProblem, FunctionIntervalRateRelationsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = FunctionIntervalRateRelationsGeneratorSchema;

    generate(config: FunctionIntervalRateRelationsGeneratorConfig): ProblemStub<FunctionIntervalRateProblem> {
        validateConfigFields('function-interval-rate-relations', config, ['estimated', 'quadratic']);
        const firstInput = integer(1, 3);
        const length = integer(2, 4) * 2;
        const lastInput = firstInput + length;
        const vertexInput = firstInput + length / 2 + integer(-2, 2);
        const factor = integer(1, 3) * (config.estimated ? 0.25 : 1);
        const linearSelected = random() < 0.35;
        const linearSlope = !config.quadratic && linearSelected ? integer(-3, 3) : null;
        const vertexOutput = linearSlope === null ? integer(5, 12) : integer(42, 58);
        const table = Array.from({length: lastInput + 2}, (_, x) => ({
            x, y: vertexOutput + (linearSlope === null ? factor * (x - vertexInput) ** 2 : linearSlope * x)
        }));
        const rate = (table[lastInput]!.y - table[firstInput]!.y) / length;
        const values = table.map(point => point.y);
        const readError = Math.max(0.5, (Math.max(...values) - Math.min(...values)) / 50);
        const estimateTolerance = Math.ceil(20 * readError / length) / 10;
        return {data: {firstInput, lastInput, vertexInput, vertexOutput, factor, linearSlope, table, rate, estimateTolerance,
            ...(config.quadratic && {context: 'heated-surface'})}};
    }
}
