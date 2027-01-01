import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {QuadraticFeatureRecordsProblem} from '../../../types/quadratic-feature-records.ts';
import {type QuadraticFeatureRecordsGeneratorConfig, QuadraticFeatureRecordsGeneratorSchema, spec} from './spec.ts';

function pick<T>(values: readonly T[]): T {
    return values[Math.floor(random() * values.length)]!;
}

export class QuadraticFeatureRecordsGenerator implements ProblemGenerator<QuadraticFeatureRecordsProblem, QuadraticFeatureRecordsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'arithmetic';
    readonly schema = QuadraticFeatureRecordsGeneratorSchema;
    readonly spec = spec;

    generate(config: QuadraticFeatureRecordsGeneratorConfig): ProblemStub<QuadraticFeatureRecordsProblem> {
        validateConfigFields(this.spec.generatorId, config, ['feature']);
        const feature = config.feature;
        if (feature !== 'extremum' && feature !== 'zeros') {
            throw new GeneratorValidationError(this.spec.generatorId, 'Choose a quadratic extremum or two distinct zeros.');
        }
        const scale = pick([-3, -2, -1, 1, 2, 3]);
        const h = pick([-2, -1, 0, 1, 2]);
        const distance = pick([1, 2]);
        const direction = pick([-1, 1]);
        const offset = pick([1, 2]);
        return {data: {kind: 'quadratic-feature-records', feature, scale, vertex: {x: h, y: -scale * distance ** 2},
            zeros: [h - distance, h + distance], scaleInput: h + direction * offset,
            verificationInput: h - direction * (3 - offset)}};
    }
}
