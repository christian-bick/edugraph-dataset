import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {SinusoidalModelProblem} from '../../../types/problems.ts';
import {SinusoidalModelRelationsGeneratorSchema, type SinusoidalModelRelationsGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));

export class SinusoidalModelRelationsGenerator implements ProblemGenerator<SinusoidalModelProblem, SinusoidalModelRelationsGeneratorConfig> {
    type = 'shape' as const;
    schema = SinusoidalModelRelationsGeneratorSchema;

    generate(config: SinusoidalModelRelationsGeneratorConfig) {
        validateConfigFields('sinusoidal-model-relations', config, ['family']);
        const {family} = config;
        if (!family) throw new GeneratorValidationError('sinusoidal-model-relations', 'Choose a sine or cosine model.');
        const contexts = ['water-level', 'platform-height', 'temperature'] as const;
        const context = contexts[integer(0, contexts.length - 1)]!;
        const amplitude = integer(2, 8), midline = amplitude + integer(3, 12);
        const period = [4, 6, 8, 10, 12, 16, 20, 24][integer(0, 7)]!;
        const phase = integer(0, period - 1);
        const values = family === 'sine' ? [0, 1, 0, -1, 0] : [1, 0, -1, 0, 1];
        const data: SinusoidalModelProblem = {
            kind: 'sinusoidal-model-relations', function: family, context, amplitude, midline, period, phase,
            referencePoints: values.map((value, i) => ({x: phase + i * period / 4, y: midline + amplitude * value}))
        };
        return {data};
    }
}

export default new SinusoidalModelRelationsGenerator();
