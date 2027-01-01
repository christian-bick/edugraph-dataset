import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {pairedIntervalRateEvidence, type PairedIntervalRatesProblem} from '../../../types/paired-interval-rates.ts';
import {rationalDivisor} from '../../../types/problem-guards/signed-rational.ts';
import {type PairedIntervalRatesGeneratorConfig, PairedIntervalRatesGeneratorSchema, spec} from './spec.ts';

function draw(min: number, max: number): number {
    return min + Math.floor(random() * (max - min + 1));
}

function commonMultiple(a: number, b: number): number {
    return a * b / Number(rationalDivisor(BigInt(a), BigInt(b)));
}

export class PairedIntervalRatesGenerator implements ProblemGenerator<PairedIntervalRatesProblem, PairedIntervalRatesGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'arithmetic';
    readonly schema = PairedIntervalRatesGeneratorSchema;
    readonly spec = spec;

    generate(config: PairedIntervalRatesGeneratorConfig): ProblemStub<PairedIntervalRatesProblem> {
        validateConfigFields(this.spec.generatorId, config, ['comparison']);
        const comparison = config.comparison;
        if (comparison !== 'quadratic' && comparison !== 'inverse') {
            throw new GeneratorValidationError(this.spec.generatorId, 'Choose quadratic or inverse proportional dependence.');
        }
        const start = draw(1, 3), step = draw(1, 2);
        const inputs = [start, start + step, start + 2 * step] as const;
        const [linear, nonlinear] = comparison === 'quadratic' ? quadraticModels() : inverseModels(inputs);
        const model = {kind: 'paired-interval-rates', inputs, linear, nonlinear} as const;
        return {data: {...model, evidence: pairedIntervalRateEvidence(model)}};
    }
}

function quadraticModels() {
    return [{family: 'affine', slope: draw(2, 6), intercept: draw(2, 8)},
        {family: 'quadratic', factor: draw(1, 2)}] as const;
}

function inverseModels(inputs: PairedIntervalRatesProblem['inputs']) {
    const slope = draw(-4, -2);
    const factor = inputs.reduce(commonMultiple) * draw(1, 2);
    return [{family: 'affine', slope, intercept: draw(Math.max(28, 1 - slope * inputs[2]), 48)},
        {family: 'inverse', factor}] as const;
}
