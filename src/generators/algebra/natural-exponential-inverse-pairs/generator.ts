import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {affineScalar} from '../../../types/problem-guards/algebra-affine.ts';
import type {NaturalExponentialInverseProblem} from '../../../types/problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {NaturalExponentialInversePairsGeneratorSchema,
    type NaturalExponentialInversePairsGeneratorConfig as Config} from './spec.ts';

const powerInputs = [[-4, 1], [-3, 2], [-2, 1], [-2, 3], [-1, 1], [-1, 4], [0, 1], [1, 4],
    [1, 2], [1, 1], [3, 2], [2, 1], [7, 3], [4, 1]] as const;
const logarithmInputs = [[1, 5], [1, 3], [1, 2], [2, 3], [3, 4], [1, 1], [5, 4], [3, 2],
    [2, 1], [5, 2], [3, 1], [4, 1], [5, 1], [7, 2]] as const;
const toRational = ([numerator, denominator]: readonly [number, number]) => affineScalar(BigInt(numerator), BigInt(denominator));

export class NaturalExponentialInversePairsGenerator implements ProblemGenerator<NaturalExponentialInverseProblem, Config> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = NaturalExponentialInversePairsGeneratorSchema;

    generate(): ProblemStub<NaturalExponentialInverseProblem> {
        return {data: {
            kind: 'natural-exponential-inverse-pair',
            logarithmAfterExponential: toRational(pick(powerInputs)),
            exponentialAfterLogarithm: toRational(pick(logarithmInputs))
        }};
    }
}
