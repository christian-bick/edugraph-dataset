import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {ContextualAffineQuadraticEquationProblem} from '../../../types/contextual-solution-problems.ts';
import {ContextualAffineQuadraticEquationsGeneratorSchema, type ContextualAffineQuadraticEquationsGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));

export class ContextualAffineQuadraticEquationsGenerator implements ProblemGenerator<ContextualAffineQuadraticEquationProblem, ContextualAffineQuadraticEquationsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = ContextualAffineQuadraticEquationsGeneratorSchema;

    generate(config: ContextualAffineQuadraticEquationsGeneratorConfig) {
        validateConfigFields('contextual-affine-quadratic-equations', config, ['profile']);
        const {profile} = config;
        if (!profile) throw new GeneratorValidationError('contextual-affine-quadratic-equations', 'Choose the family of the contextual equation.');
        if (profile === 'affine') {
            const initial = integer(4, 17), perItem = integer(2, 8), quantity = integer(3, 21);
            return {data: {kind: 'affine-purchase' as const, initial, perItem, quantity, total: initial + perItem * quantity}};
        }
        const difference = integer(2, 12), width = integer(3, 14), length = width + difference;
        return {data: {kind: 'rectangular-area' as const, difference, width, length, area: width * length}};
    }
}
