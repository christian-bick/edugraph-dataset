import {validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FractionUnitSharingProblem} from '../../../types/problems.ts';
import {buildUnitSharingProblem} from '../fraction-unit-sharing-domain.ts';
import {sampleUnitSharing} from '../fraction-unit-sharing-profiles.ts';
import {FractionUnitSharingRelationsGeneratorSchema, type FractionUnitSharingRelationsGeneratorConfig} from './spec.ts';

export class FractionUnitSharingRelationsGenerator implements ProblemGenerator<FractionUnitSharingProblem, FractionUnitSharingRelationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'fraction';
    schema = FractionUnitSharingRelationsGeneratorSchema;
    generate(config: FractionUnitSharingRelationsGeneratorConfig): ProblemStub<FractionUnitSharingProblem> {
        validateConfigFields('fraction-unit-sharing-relations', config, ['numberProfile']);
        const [b, n] = sampleUnitSharing('sharing', config.numberProfile);
        return {data: buildUnitSharingProblem(b, n, config.numberProfile!.relation, random() < 0.5 ? 'ribbon' : 'rope')};
    }
}
