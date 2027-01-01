import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {SpatialTriple, SpatialVectorProblem} from '../../../types/spatial-vector-configurations.ts';
import {type SpatialVectorConfigurationsGeneratorConfig, SpatialVectorConfigurationsGeneratorSchema} from './spec.ts';

const id = 'spatial-vector-configurations';
const integer = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));
const add = (a: SpatialTriple, b: SpatialTriple): SpatialTriple => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const difference = (a: SpatialTriple, b: SpatialTriple): SpatialTriple => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: SpatialTriple, b: SpatialTriple) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const coordinate = () => integer(-4, 4);
const nonzero = () => (random() < 0.5 ? -1 : 1) * integer(1, 4);

export class SpatialVectorConfigurationsGenerator implements ProblemGenerator<SpatialVectorProblem, SpatialVectorConfigurationsGeneratorConfig> {
    type = 'shape' as const;
    schema = SpatialVectorConfigurationsGeneratorSchema;

    generate(config: SpatialVectorConfigurationsGeneratorConfig): ProblemStub<SpatialVectorProblem> {
        validateConfigFields(id, config, ['profile']);
        const {profile} = config;
        if (profile === 'acute' || profile === 'perpendicular' || profile === 'obtuse') {
            const magnitudes = [integer(2, 8), integer(2, 8)] as const;
            const magnitudeProduct = magnitudes[0] * magnitudes[1];
            const product = profile === 'perpendicular' ? 0 : (profile === 'acute' ? 1 : -1) * integer(1, magnitudeProduct - 1);
            return {data: {profile, magnitudes, dot: product}};
        }
        const start = [coordinate(), coordinate(), coordinate()] as const;
        const direction = [nonzero(), nonzero(), coordinate()] as const;
        const firstSquared = dot(direction, direction);
        if (profile === 'displacement') {
            return {data: {profile, start, end: add(start, direction), direction, squaredLength: firstSquared}};
        }
        if (profile !== 'dot-angle' && profile !== 'cosine-angle') throw new GeneratorValidationError(id, 'Choose a spatial vector relation.');
        const second = [direction[1], -direction[0], coordinate()] as const;
        const offset = difference(direction, second), secondSquared = dot(second, second);
        const product = dot(direction, second);
        return {data: {profile, vertex: start, ends: [add(start, direction), add(start, second)], directions: [direction, second],
            squaredLengths: [firstSquared, secondSquared, dot(offset, offset)], dot: product,
            degrees: Math.acos(product / Math.sqrt(firstSquared * secondSquared)) * 180 / Math.PI}};
    }
}
