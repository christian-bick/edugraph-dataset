import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ConstructionTriangle, TheoremConstructionProblem} from '../../../types/theorem-construction.ts';
import {type TheoremConstructionConstraintsGeneratorConfig, TheoremConstructionConstraintsGeneratorSchema} from './spec.ts';

const choose = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
const legPairs = [[3, 4], [4, 6], [5, 6], [5, 9], [6, 8], [7, 9], [8, 11], [9, 12], [4, 7], [5, 8]] as const;
const templates: readonly ConstructionTriangle[] = [
    [[0, 0], [4, 0], [1, 3]], [[0, 0], [5, 0], [2, 4]], [[0, 0], [6, 0], [2, 3]],
    [[0, 0], [5, 0], [4, 2]], [[0, 0], [5, 0], [1, 2]], [[0, 0], [6, 0], [4, 4]],
    [[0, 0], [7, 0], [3, 4]], [[0, 0], [6, 0], [2, 5]]
];

export class TheoremConstructionConstraintsGenerator implements ProblemGenerator<TheoremConstructionProblem, TheoremConstructionConstraintsGeneratorConfig> {
    type = 'shape' as const;
    schema = TheoremConstructionConstraintsGeneratorSchema;

    generate(config: TheoremConstructionConstraintsGeneratorConfig): ProblemStub<TheoremConstructionProblem> {
        validateConfigFields('theorem-construction-constraints', config, ['theorem']);
        const {theorem} = config;
        if (theorem === 'pythagoras') {
            const legs = choose(legPairs);
            return {data: {kind: 'theorem-construction', theorem, legs, targetSquared: legs[0] ** 2 + legs[1] ** 2}};
        }
        if (theorem === 'similarity') {
            return {data: {kind: 'theorem-construction', theorem, original: choose(templates), factor: choose([.5, 1.5, 2])}};
        }
        throw new GeneratorValidationError('theorem-construction-constraints', 'Choose the Pythagorean theorem or similarity.');
    }
}
