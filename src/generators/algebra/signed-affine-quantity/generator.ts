import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import {signedAffineContexts, type SignedAffineContext} from '../../../types/functions-and-bivariate-statistics.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {affineRule} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import type {SignedAffineQuantityProblem} from '../../../types/problems.ts';
import {SignedAffineQuantityGeneratorSchema, type SignedAffineQuantityGeneratorConfig} from './spec.ts';

const generatorId = 'signed-affine-quantity';
const contexts = ['temperature', 'elevation', 'position'] as const satisfies readonly SignedAffineContext[];
const integer = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));

export class SignedAffineQuantityGenerator implements ProblemGenerator<SignedAffineQuantityProblem, SignedAffineQuantityGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = SignedAffineQuantityGeneratorSchema;

    generate(config: SignedAffineQuantityGeneratorConfig): ProblemStub<SignedAffineQuantityProblem> {
        validateConfigFields(generatorId, config, ['relations']);
        const {relations: source} = config;
        if (source !== 'signed-model' && source !== 'signed-parameters' && source !== 'signed-equation'
            && source !== 'signed-prediction' && source !== 'signed-inversion') {
            throw new GeneratorValidationError(generatorId, 'Choose a supported signed affine relationship profile.');
        }
        const context = contexts[integer(0, contexts.length - 1)]!;
        const quantities = signedAffineContexts[context];
        const slopeNumerator = integer(-4, 4);
        // Keep both quantities varying in the joint equation; horizontal laws remain available for parameter tasks.
        const slope = ((config.varyingCoordinates || source === 'signed-inversion') && slopeNumerator === 0 ? 1 : slopeNumerator) / 2;
        const magnitude = integer(2, 6);
        const intercept = (integer(0, 1) === 0 ? -1 : 1) * magnitude;
        // A requested value at zero is paired with the next elapsed-time unit to witness the signed rate.
        const firstInput = config.valueAtZero ? 1 : integer(1, 2);
        const secondInput = firstInput + 2;
        const relation = affineRule(slope, intercept, [0, firstInput, secondInput, secondInput + 1]);
        const [initial, first, second] = relation.points;
        const parameterWitness = {initial: initial!, first: first!, second: second!,
            inputDifference: second!.x - first!.x, outputDifference: second!.y - first!.y};
        const evidence = {kind: 'signed-affine-quantity' as const, source, ...quantities, relation, parameterWitness};
        if (source === 'signed-prediction' || source === 'signed-inversion') {
            const point = relation.points[integer(1, 2)]!;
            return {data: {...evidence, source, application: {context, interval: [0, secondInput + 1], point}}};
        }
        return {data: {...evidence, source}};
    }
}
