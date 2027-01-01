import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import {type BinomialSampleProblem, normalInterval95, type NormalPrecisionSample} from '../../../types/binomial-samples.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {type BinomialSamplesGeneratorConfig, BinomialSamplesGeneratorSchema, spec} from './spec.ts';

function draw(min: number, max: number): number {
    return min + Math.floor(random() * (max - min + 1));
}

function choose<T>(values: readonly T[]): T {
    return values[draw(0, values.length - 1)]!;
}

export class BinomialSamplesGenerator implements ProblemGenerator<BinomialSampleProblem, BinomialSamplesGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'statistics';
    readonly schema = BinomialSamplesGeneratorSchema;
    readonly spec = spec;

    generate(config: BinomialSamplesGeneratorConfig): ProblemStub<BinomialSampleProblem> {
        validateConfigFields(this.spec.generatorId, config, ['relation']);
        const relation = config.relation;
        if (relation !== 'estimate' && relation !== 'precision') {
            throw new GeneratorValidationError(this.spec.generatorId, 'Choose an estimation or fixed-confidence precision profile.');
        }
        const frame = {kind: 'binomial-samples', context: choose(['inspection', 'game', 'germination'] as const)} as const;
        if (relation === 'estimate') {
            const trials = choose([30, 40, 50, 60, 75]);
            const probability = draw(3, 7) / 10;
            let hits = 0;
            for (let trial = 0; trial < trials; trial++) hits += Number(random() < probability);
            return {data: {...frame, relation, sample: {trials, hits}}};
        }
        const proportionTenths = draw(3, 7);
        const smaller = choose([40, 50, 60, 80]);
        const larger = smaller * draw(2, 3);
        const study = (trials: number): NormalPrecisionSample => {
            const counts = {trials, hits: trials * proportionTenths / 10};
            return {...counts, interval: normalInterval95(counts)};
        };
        return {data: {...frame, relation, confidence: 95, samples: [study(smaller), study(larger)]}};
    }
}
