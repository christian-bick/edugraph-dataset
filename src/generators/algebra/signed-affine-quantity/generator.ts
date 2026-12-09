import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {affineRule} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import type {SignedAffineQuantityProblem} from '../../../types/problems.ts';
import {SignedAffineQuantityGeneratorSchema, type SignedAffineQuantityGeneratorConfig} from './spec.ts';

const generatorId = 'signed-affine-quantity';
const families = [
    {input: {name: 'Elapsed time', unit: 'hours'}, output: {name: 'Air temperature', unit: '°C'}},
    {input: {name: 'Elapsed time', unit: 'seconds'}, output: {name: 'Height relative to a marker', unit: 'meters'}},
    {input: {name: 'Elapsed time', unit: 'minutes'}, output: {name: 'Position relative to a checkpoint', unit: 'meters'}}
] as const;
const integer = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));

export class SignedAffineQuantityGenerator implements ProblemGenerator<SignedAffineQuantityProblem, SignedAffineQuantityGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = SignedAffineQuantityGeneratorSchema;

    generate(config: SignedAffineQuantityGeneratorConfig): ProblemStub<SignedAffineQuantityProblem> {
        validateConfigFields(generatorId, config, ['relations']);
        const {relations: source} = config;
        if (source !== 'signed-model' && source !== 'signed-parameters' && source !== 'signed-equation') {
            throw new GeneratorValidationError(generatorId, 'Choose a supported signed affine relationship profile.');
        }
        const quantities = families[integer(0, families.length - 1)]!;
        const slopeNumerator = integer(-4, 4);
        // Keep both quantities varying in the joint equation; horizontal laws remain available for parameter tasks.
        const slope = (config.varyingCoordinates && slopeNumerator === 0 ? 1 : slopeNumerator) / 2;
        const magnitude = integer(2, 6);
        const intercept = (integer(0, 1) === 0 ? -1 : 1) * magnitude;
        // A requested value at zero is paired with the next elapsed-time unit to witness the signed rate.
        const firstInput = config.valueAtZero ? 1 : integer(1, 2);
        const secondInput = firstInput + 2;
        const relation = affineRule(slope, intercept, [0, firstInput, secondInput, secondInput + 1]);
        const [initial, first, second] = relation.points;
        return {data: {
            kind: 'signed-affine-quantity', source, ...quantities, relation,
            parameterWitness: {initial: initial!, first: first!, second: second!,
                inputDifference: second!.x - first!.x, outputDifference: second!.y - first!.y}
        }};
    }
}
