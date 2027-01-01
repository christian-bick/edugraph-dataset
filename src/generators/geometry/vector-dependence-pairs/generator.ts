import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {VectorComponents, VectorDependenceProblem} from '../../../types/vector-coordinate-models.ts';
import {type VectorDependencePairsGeneratorConfig, VectorDependencePairsGeneratorSchema} from './spec.ts';

const nonzero = () => (random() < 0.5 ? -1 : 1) * (1 + Math.floor(random() * 4));
export class VectorDependencePairsGenerator implements ProblemGenerator<VectorDependenceProblem, VectorDependencePairsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = VectorDependencePairsGeneratorSchema;

    generate(config: VectorDependencePairsGeneratorConfig): ProblemStub<VectorDependenceProblem> {
        validateConfigFields('vector-dependence-pairs', config, ['dimension']);
        const {dimension} = config;
        if (dimension !== 2 && dimension !== 3) throw new GeneratorValidationError('vector-dependence-pairs', 'Choose the count of components.');
        const a = nonzero(), b = random() < 0.55 ? 0 : nonzero(), c = nonzero();
        const shape = (x: number, y: number, z: number): VectorComponents => dimension === 2 ? [x + 0, y + 0] : [x + 0, y + 0, z + 0];
        const first = shape(a, b, c), factor = nonzero();
        const choice = random();
        if (choice < 0.2) return {data: {first: shape(0, 0, 0), second: first, witness: 'zero'}};
        if (choice < 0.55) return {data: {first, second: shape(factor * a, factor * b, factor * c), witness: 'proportional', factor}};
        return {data: {first, second: shape(factor * a, factor * b + nonzero(), factor * c), witness: 'incompatible', factor}};
    }
}
