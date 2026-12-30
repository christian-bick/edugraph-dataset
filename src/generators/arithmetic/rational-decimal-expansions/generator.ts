import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RationalDecimalExpansionProblem} from '../../../types/problems.ts';
import {buildFractionConversion, buildRationalDecimalExpansion, decimalExpansionPairs, fractionConversionPairs} from './domain.ts';
import {divisionChoices, RationalDecimalExpansionsGeneratorSchema, type RationalDecimalExpansionsGeneratorConfig} from './spec.ts';

const generatorId = 'rational-decimal-expansions';

export class RationalDecimalExpansionsGenerator implements ProblemGenerator<
    RationalDecimalExpansionProblem, RationalDecimalExpansionsGeneratorConfig
> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = RationalDecimalExpansionsGeneratorSchema;

    generate(config: RationalDecimalExpansionsGeneratorConfig): ProblemStub<RationalDecimalExpansionProblem> {
        validateConfigFields(generatorId, config, ['facet', 'sign']);
        const {facet, sign} = config;
        if (sign !== 1 && sign !== -1) {
            throw new GeneratorValidationError(generatorId, 'Choose a supported decimal expansion facet and sign profile.');
        }
        if (facet === 'fraction-conversion') {
            const pair = fractionConversionPairs[Math.floor(random() * fractionConversionPairs.length)]!;
            return {data: buildFractionConversion(pair, sign)};
        }
        const pairs = facet === 'decimal-behavior' ? decimalExpansionPairs : divisionChoices.find(choice => choice.facet === facet)?.pairs;
        if (!pairs?.length) throw new GeneratorValidationError(generatorId, 'Choose a supported decimal expansion facet.');
        const pair = pairs[Math.floor(random() * pairs.length)]!;
        return {data: buildRationalDecimalExpansion(pair, sign)};
    }
}
