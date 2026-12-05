import {validateConfigFields} from '../../../lib/errors.ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FractionScaleRelationProblem} from '../../../types/problems.ts';
import {buildFractionScaleRelation, fractionScaleDomain, selectFractionScaleFrame} from '../fraction-scale-domain.ts';
import {admittedNumberPartition} from '../candidate-number-partition.ts';
import {admittedPartitions, FractionScaleRelationsGeneratorSchema, type FractionScaleRelationsGeneratorConfig} from './spec.ts';

export class FractionScaleRelationsGenerator implements ProblemGenerator<FractionScaleRelationProblem, FractionScaleRelationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'fraction';
    schema = FractionScaleRelationsGeneratorSchema;

    generate(config: FractionScaleRelationsGeneratorConfig): ProblemStub<FractionScaleRelationProblem> {
        validateConfigFields('fraction-scale-relations', config, ['numberProfile']);
        const profile = admittedNumberPartition(config.numberProfile!, admittedPartitions, 'fraction-scale-relations');
        const domain = fractionScaleDomain('comparison', profile.shape, createCanonicalNumericRange(profile.upper));
        const rows = profile.candidateIndices.map(index => domain[index]!);
        return {data: buildFractionScaleRelation(selectFractionScaleFrame(rows, profile.shape, random), profile.shape)};
    }
}
