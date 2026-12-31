import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import {createWholeNumberPlaceValues} from '../../../lib/whole-number-notation.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {WholeNumberRepresentation, WholeNumberRepresentationsProblem} from '../../../types/problems.ts';
import {type WholeNumberRepresentationsGeneratorConfig, WholeNumberRepresentationsGeneratorSchema} from './spec.ts';

const GENERATOR_ID = 'whole-number-representations';

function representSum(first: number, second: number): WholeNumberRepresentation {
    const number = first + second;
    return {number, placeValues: createWholeNumberPlaceValues(number), sumOperands: [first, second]};
}

export class WholeNumberRepresentationsGenerator implements ProblemGenerator<
    WholeNumberRepresentationsProblem, WholeNumberRepresentationsGeneratorConfig
> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = WholeNumberRepresentationsGeneratorSchema;

    generate(config: WholeNumberRepresentationsGeneratorConfig): ProblemStub<WholeNumberRepresentationsProblem> {
        validateConfigFields(GENERATOR_ID, config, ['maximum']);
        const {maximum} = config;
        if (maximum !== 1_000_000) {
            throw new GeneratorValidationError(GENERATOR_ID, 'Expected one million as the inclusive upper bound.');
        }

        const minimumTens = 1_000;
        const tens = minimumTens + Math.floor(random() * (maximum / 10 - minimumTens));
        const ones = 1 + Math.floor(random() * 9);
        return {data: {representations: [representSum(10 * tens, ones), representSum(maximum - 1, 1)]}};
    }
}
