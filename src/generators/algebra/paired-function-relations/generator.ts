import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {PairedFunctionRelationsProblem} from '../../../types/problems.ts';
import {affineRule} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {PairedFunctionRelationsGeneratorSchema, type PairedFunctionRelationsGeneratorConfig} from './spec.ts';

const generatorId = 'paired-function-relations';
const randomInt = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));

export class PairedFunctionRelationsGenerator implements ProblemGenerator<PairedFunctionRelationsProblem, PairedFunctionRelationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = PairedFunctionRelationsGeneratorSchema;

    generate(config: PairedFunctionRelationsGeneratorConfig): ProblemStub<PairedFunctionRelationsProblem> {
        validateConfigFields(generatorId, config, ['property']);
        const {property} = config;
        if (!property || !['rate', 'monotonicity', 'unit-rate'].includes(property)) {
            throw new GeneratorValidationError(generatorId, 'Choose a supported property.');
        }
        const proportional = property === 'unit-rate';
        const minSlope = proportional ? 1 : -2;
        const firstSlope = randomInt(minSlope, 4);
        const secondSlope = randomInt(minSlope, 4);
        const interval = [0, randomInt(3, 5)] as const;
        const make = (slope: number) => affineRule(slope, proportional ? 0 : randomInt(-4, 5), [interval[0], 1, 2, interval[1]]);
        const first = make(firstSlope);
        const second = make(secondSlope);
        return {data: {
            kind: 'paired-function-relations', property, first, second, interval,
            comparison: first.slope === second.slope ? 0 : first.slope < second.slope ? -1 : 1
        }};
    }
}

export default new PairedFunctionRelationsGenerator();
