import {validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FractionUnitPartitionProblem} from '../../../types/problems.ts';
import {buildUnitPartitionProblem} from '../fraction-unit-sharing-domain.ts';
import {sampleUnitSharing} from '../fraction-unit-sharing-profiles.ts';
import {FractionUnitPartitionModelGeneratorSchema, type FractionUnitPartitionModelGeneratorConfig} from './spec.ts';

export class FractionUnitPartitionModelGenerator implements ProblemGenerator<FractionUnitPartitionProblem, FractionUnitPartitionModelGeneratorConfig> {
    type: AbstractProblem['type'] = 'fraction';
    schema = FractionUnitPartitionModelGeneratorSchema;
    generate(config: FractionUnitPartitionModelGeneratorConfig): ProblemStub<FractionUnitPartitionProblem> {
        validateConfigFields('fraction-unit-partition-model', config, ['numberProfile']);
        const [b, n] = sampleUnitSharing('partition', config.numberProfile);
        return {data: buildUnitPartitionProblem(b, n, config.numberProfile!.relation, random() < 0.5 ? 'ribbon' : 'rope')};
    }
}
