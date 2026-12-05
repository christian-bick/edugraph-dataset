import {validateConfigFields} from '../../../lib/errors.ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FractionProductRelationProblem} from '../../../types/problems.ts';
import {buildFractionProductRelation, fractionProductDomain, selectFractionProductOperands} from '../fraction-product-domain.ts';
import {admittedNumberPartition} from '../candidate-number-partition.ts';
import {admittedPartitions, FractionProductRelationsGeneratorSchema, type FractionProductRelationsGeneratorConfig} from './spec.ts';

export class FractionProductRelationsGenerator implements ProblemGenerator<FractionProductRelationProblem, FractionProductRelationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'fraction';
    schema = FractionProductRelationsGeneratorSchema;

    generate(config: FractionProductRelationsGeneratorConfig): ProblemStub<FractionProductRelationProblem> {
        validateConfigFields('fraction-product-relations', config, ['numberProfile']);
        const profile = admittedNumberPartition(config.numberProfile!, admittedPartitions, 'fraction-product-relations');
        const domain = fractionProductDomain('relation', profile.shape, createCanonicalNumericRange(profile.upper));
        const rows = profile.candidateIndices.map(index => domain[index]!);
        return {data: buildFractionProductRelation(selectFractionProductOperands(rows, random()), profile.shape, random() < 0.5 ? 'ribbon' : 'rope')};
    }
}
