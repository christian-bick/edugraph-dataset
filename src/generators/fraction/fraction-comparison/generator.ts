import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FractionComparisonProblem} from '../../../types/problems.ts';
import {FractionComparisonGeneratorSchema, type FractionComparisonGeneratorConfig} from './spec.ts';
import {comparisonFrames, comparisonProfiles, comparisonProblem} from './profiles.ts';
import {comparisonPartCountUpper} from './range-domain.ts';

export class FractionComparisonGenerator implements ProblemGenerator<FractionComparisonProblem, FractionComparisonGeneratorConfig> {
    type: AbstractProblem['type'] = 'fraction';
    schema = FractionComparisonGeneratorSchema;

    generate(config: FractionComparisonGeneratorConfig): ProblemStub<FractionComparisonProblem> {
        validateConfigFields('fraction-comparison', config, ['numberProfile']);
        const profile = config.numberProfile!;
        const upper = comparisonPartCountUpper(profile.range);
        const admitted = Array.isArray(profile.candidateIndices) && comparisonProfiles.some(({value}) => value.range.max === upper
            && value.candidateIndices.length === profile.candidateIndices.length
            && value.candidateIndices.every((index, i) => index === profile.candidateIndices[i]));
        if (!admitted) throw new GeneratorValidationError('fraction-comparison', 'Choose an admitted comparison profile.');
        // Every denominator is named in this finite domain. Within a bundle the denominator(s), family
        // and relation are fixed; the remaining numerator choices have equal native mass.
        const index = profile.candidateIndices[Math.floor(random() * profile.candidateIndices.length)]!;
        return {data: comparisonProblem(comparisonFrames[index]!)};
    }
}
