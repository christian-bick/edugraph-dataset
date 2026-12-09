import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ExponentialLogarithmProblem} from '../../../types/problems.ts';
import {affineScalar} from '../../../types/problem-guards/algebra-affine.ts';
import {inverseSolve, logarithmicModel} from '../../../types/problem-guards/exponential-logarithm.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {ExponentialLogarithmRelationsGeneratorSchema, type ExponentialLogarithmRelationsGeneratorConfig} from './spec.ts';

const q = (n: number, d = 1) => affineScalar(BigInt(n), BigInt(d));
function inversePair(compound: boolean) {
    const root = pick([q(2), q(3), q(5), q(1,2), q(1,3), q(3,2), q(2,3)]);
    const half = pick([true,false]);
    const base = half ? q(root.numerator ** 2, root.denominator ** 2) : root;
    const exponent = half ? q(pick([-3,-1,1,3,5]),2) : q(randomInteger(-3,4));
    const multiplier = compound ? pick([-3,-2,2,3]) : 1;
    const addend = compound ? pick([-4,-3,-1,1,2,4]) : 0;
    return inverseSolve(base, exponent, pick(['exponent','argument'] as const), multiplier, addend);
}

export class ExponentialLogarithmRelationsGenerator implements ProblemGenerator<ExponentialLogarithmProblem, ExponentialLogarithmRelationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = ExponentialLogarithmRelationsGeneratorSchema;
    generate(config: ExponentialLogarithmRelationsGeneratorConfig): ProblemStub<ExponentialLogarithmProblem> {
        validateConfigFields('exponential-logarithm-relations', config, ['relation']);
        if (!config.relation || !['equivalence','inverse-equation','model-equation','model-estimate'].includes(config.relation)) {
            throw new GeneratorValidationError('exponential-logarithm-relations', 'Choose an inverse pair, equation or model evaluation.');
        }
        // None of these ratios or reciprocals is an integer power of 2 or 10.
        const [large, small] = pick([[3,2],[5,3],[7,4],[9,5],[11,7],[13,8]] as const);
        const growth = pick([true,false]), scale = randomInteger(2,19);
        const initial = scale * (growth ? small : large), target = scale * (growth ? large : small);
        const coefficient = q((growth ? 1 : -1)*randomInteger(1,3), randomInteger(1,4));
        const places = config.relation === 'model-estimate' ? pick([1,2,3] as const) : 2;
        const model = logarithmicModel(pick(['signal-power','water-volume'] as const), pick([2,10,'e'] as const), initial, coefficient, target, places);
        return {data: {...inversePair(config.relation === 'inverse-equation'), model}};
    }
}
