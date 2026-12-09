import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CoordinateLineProblem} from '../../../types/problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {add, scale, samplePoint, sampleDirection, quarterTurn, dot, determinant} from '../proof-coordinate-arithmetic.ts';
import {
    CoordinateLineRelationsGeneratorSchema,
    type CoordinateLineRelationsGeneratorConfig as Config
} from './spec.ts';

const generatorId = 'coordinate-line-relations';

export class CoordinateLineRelationsGenerator implements ProblemGenerator<CoordinateLineProblem, Config> {
    type: AbstractProblem['type'] = 'shape';
    schema = CoordinateLineRelationsGeneratorSchema;
    generate(config: Config): ProblemStub<CoordinateLineProblem> {
        validateConfigFields(generatorId, config, ['relation']);
        const relation = config.relation;
        if (relation !== 'parallel' && relation !== 'perpendicular')
            throw new GeneratorValidationError(generatorId, 'Choose a line relation.');
        const a = samplePoint(),
            direction = sampleDirection(),
            normal = quarterTurn(direction),
            b = add(a, direction);
        const through = add(add(a, scale(normal, pick([-2, -1, 1, 2]))), scale(direction, pick([-1, 0, 1])));
        const requiredDirection = relation === 'parallel' ? direction : normal;
        const perpendicular = quarterTurn(requiredDirection);
        const candidateDirection = scale(pick([requiredDirection, perpendicular]), pick([-2, -1, 1, 2]));
        const candidateTest =
            relation === 'parallel' ? determinant(direction, candidateDirection) : dot(direction, candidateDirection);
        const [u, v] = perpendicular;
        const sign = u < 0 || (u === 0 && v < 0) ? -1 : 1;
        const coefficients = scale(perpendicular, sign);
        return {
            data: {
                kind: 'coordinate-line-relations',
                relation,
                criterion: relation === 'parallel' ? 'zero-determinant' : 'zero-dot-product',
                reference: [a, b],
                direction,
                through,
                requiredDirection,
                equation: [...coefficients, dot(coefficients, through)],
                candidatePoint: add(through, candidateDirection),
                candidateDirection,
                candidateTest,
                candidateFits: candidateTest === 0
            }
        };
    }
}
export default new CoordinateLineRelationsGenerator();
