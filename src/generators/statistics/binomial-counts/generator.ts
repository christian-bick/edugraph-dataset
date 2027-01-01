import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {BinomialComparison, BinomialCountProblem} from '../../../types/binomial-counts.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {type BinomialCountsGeneratorConfig, BinomialCountsGeneratorSchema, spec} from './spec.ts';

function draw(min: number, max: number): number {
    return min + Math.floor(random() * (max - min + 1));
}

function choose<T>(values: readonly T[]): T {
    return values[draw(0, values.length - 1)]!;
}

export class BinomialCountsGenerator implements ProblemGenerator<BinomialCountProblem, BinomialCountsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'statistics';
    readonly schema = BinomialCountsGeneratorSchema;
    readonly spec = spec;

    generate(config: BinomialCountsGeneratorConfig): ProblemStub<BinomialCountProblem> {
        validateConfigFields(this.spec.generatorId, config, ['relation']);
        const relation = config.relation;
        const frame = {kind: 'binomial-counts'} as const;
        if (relation === 'normal') {
            const trials = draw(16, 23);
            return {data: {...frame, relation, model: {trials, probability: [1, 2]},
                skewedModel: {trials, probability: choose([[1, 5], [4, 5]] as const)}, minimumExpected: 5}};
        }
        if (relation !== 'model' && relation !== 'mass' && relation !== 'cumulative' && relation !== 'moments') {
            throw new GeneratorValidationError(this.spec.generatorId, 'Choose a supported binomial count relation.');
        }
        const model = {trials: relation === 'moments' ? draw(10, 20) : draw(5, 12),
            probability: choose([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5]] as const)};
        const base = {...frame, model};
        if (relation === 'model') {
            const failure = choose(['fixed-count', 'constant-probability', 'independence'] as const);
            const [a, b] = model.probability;
            const comparison: BinomialComparison = failure === 'constant-probability'
                ? {failure, nextProbability: a * 2 === b ? [1, 3] : [1, 2]} : {failure};
            return {data: {...base, relation, comparison}};
        }
        if (relation === 'moments') {
            const [a, b] = model.probability;
            const mean = model.trials * a / b;
            const observed = Math.max(0, Math.min(model.trials, Math.round(mean) + choose([-3, -2, 2, 3])));
            return {data: {...base, relation, observed}};
        }
        const count = relation === 'mass' ? draw(1, model.trials - 1) : draw(1, Math.min(5, model.trials - 1));
        return {data: {...base, relation, count}};
    }
}
