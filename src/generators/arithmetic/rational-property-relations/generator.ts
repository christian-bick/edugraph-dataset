import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RationalPropertyRelationProblem} from '../../../types/problems.ts';
import {buildPropertyRelation, propertyFrames} from './domain.ts';
import {propertyProfiles, RationalPropertyRelationsGeneratorSchema, type RationalPropertyRelationsGeneratorConfig} from './spec.ts';

const generatorId = 'rational-property-relations';

export class RationalPropertyRelationsGenerator
    implements ProblemGenerator<RationalPropertyRelationProblem, RationalPropertyRelationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = RationalPropertyRelationsGeneratorSchema;

    generate(config: RationalPropertyRelationsGeneratorConfig): ProblemStub<RationalPropertyRelationProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        const request = config.profile;
        const profile = propertyProfiles.find(([, candidate]) => candidate.law === request?.law
            && candidate.form === request?.form && candidate.signed === request?.signed && candidate.divisor === request?.divisor)?.[1];
        if (!profile) throw new GeneratorValidationError(generatorId, 'Choose a supported property, number form, and sign profile.');
        const frames = propertyFrames(profile);
        return {data: buildPropertyRelation(profile, frames[Math.floor(random() * frames.length)]!)};
    }
}
