import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {GrowthModelProblem} from '../../../types/problems.ts';
import {GrowthModelLawsGeneratorSchema, type GrowthModelLawsGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));
const contexts = ['water-capacity', 'account-balance', 'material-stock'] as const;

export class GrowthModelLawsGenerator implements ProblemGenerator<GrowthModelProblem, GrowthModelLawsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = GrowthModelLawsGeneratorSchema;

    generate(config: GrowthModelLawsGeneratorConfig) {
        validateConfigFields('growth-model-laws', config, ['family']);
        const {family} = config;
        if (family !== 'affine' && family !== 'exponential') {
            throw new GeneratorValidationError('growth-model-laws', 'Choose an affine or exponential growth law.');
        }
        const initial = integer(2, 8) * 16;
        const difference = [-8, -4, 4, 8, 12][integer(0, 4)]!;
        const percentage = [-50, -25, 25, 50, 100][integer(0, 4)]!;
        const factor = 1 + percentage / 100;
        const interval = {minimum: 0, maximum: 3};
        const points = Array.from({length: 4}, (_, x) => ({
            x, y: family === 'affine' ? initial + difference * x : initial * factor ** x
        }));
        const context = contexts[integer(0, contexts.length - 1)]!;
        const options = ['fixed-amount', 'current-percent', 'original-percent'] as const;
        const rotation = integer(0, options.length - 1);
        const equalityPoint = points[integer(1, points.length - 1)]!;
        return {data: {kind: 'growth-model-law' as const, family, context, interval, affine: {initial, difference},
            exponential: {initial, factor, percent: percentage}, points,
            equality: {input: equalityPoint.x, output: equalityPoint.y},
            classificationOrder: [...options.slice(rotation), ...options.slice(0, rotation)]}};
    }
}

export default new GrowthModelLawsGenerator();
