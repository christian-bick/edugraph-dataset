import {validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {SignedDistributiveProductExample, SignedDistributiveProductProblem, SignedRational} from '../../../types/problems.ts';
import {makeSignedRational, negateSignedRational} from '../signed-rational-helpers.ts';
import {SignedDistributiveProductsGeneratorSchema, type SignedDistributiveProductsGeneratorConfig} from './spec.ts';

const generatorId = 'signed-distributive-products';
const magnitudes = [[2, 3], [3, 4], [4, 3], [3, 2], [5, 3], [2, 1], [5, 2], [3, 1]] as const;

const rationalPairs = magnitudes.flatMap(first => magnitudes.filter(second =>
    first !== second && (first[1] !== 1 || second[1] !== 1) && first[0] * second[0] <= 5 * first[1] * second[1]
).map(second => [first, second] as const));

/** Each derived product is the additive inverse of the preceding term in a zero-sum equality. */
function makeExample(first: SignedRational, second: SignedRational): SignedDistributiveProductExample {
    const positiveProduct = makeSignedRational(first.numerator * second.numerator, first.denominator * second.denominator);
    const mixedProduct = negateSignedRational(positiveProduct);
    return {
        first, second, firstOpposite: negateSignedRational(first), secondOpposite: negateSignedRational(second),
        positiveProduct, mixedProduct, doubleNegativeProduct: negateSignedRational(mixedProduct)
    };
}

export class SignedDistributiveProductsGenerator implements ProblemGenerator<SignedDistributiveProductProblem, SignedDistributiveProductsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = SignedDistributiveProductsGeneratorSchema;

    generate(config: SignedDistributiveProductsGeneratorConfig): ProblemStub<SignedDistributiveProductProblem> {
        validateConfigFields(generatorId, config, []);
        const [first, second] = rationalPairs[Math.floor(random() * rationalPairs.length)]!;
        return {data: {
            kind: 'signed-distributive-products',
            unitExample: makeExample(makeSignedRational(1, 1), makeSignedRational(1, 1)),
            rationalExample: makeExample(makeSignedRational(first[0], first[1]), makeSignedRational(second[0], second[1]))
        }};
    }
}
