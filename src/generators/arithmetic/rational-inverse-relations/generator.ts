import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {calculateExactBinaryValue} from '../../../types/problem-guards/exact-numeric-calculation.ts';
import type {RationalInverseRelationProblem} from '../../../types/rational-inverse-relation.ts';
import {type RationalInverseRelationsGeneratorConfig, RationalInverseRelationsGeneratorSchema} from './spec.ts';

const frames = {
    addition: [[-1, 5, -2, 5], [-2, 3, 1, 6], [-3, 4, 1, 8], [-3, 10, -1, 5], [-5, 6, 1, 3], [-5, 8, 1, 4]],
    multiplication: [[-1, 2, 2, 3], [-2, 3, 3, 4], [-3, 4, -2, 5], [-3, 5, 1, 2], [-3, 8, 4, 5], [-5, 6, -1, 4]]
} as const;

export class RationalInverseRelationsGenerator implements ProblemGenerator<RationalInverseRelationProblem, RationalInverseRelationsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = RationalInverseRelationsGeneratorSchema;

    generate(config: RationalInverseRelationsGeneratorConfig): ProblemStub<RationalInverseRelationProblem> {
        validateConfigFields('rational-inverse-relations', config, ['operation']);
        const {operation} = config;
        if (operation !== 'addition' && operation !== 'multiplication') {
            throw new GeneratorValidationError('rational-inverse-relations', 'Expected a forward operation with an exact inverse.');
        }
        const options = frames[operation];
        const [n, d, k, m] = options[Math.floor(random() * options.length)]!;
        const input = {numerator: n, denominator: d};
        const operand = {numerator: k, denominator: m};
        const result = calculateExactBinaryValue(operation, input, operand);
        return {data: {kind: 'rational-inverse-relation', operation, input, operand, result}};
    }
}
