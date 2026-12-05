import {validateConfigFields} from '../../../lib/errors.ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FractionProductProblem} from '../../../types/problems.ts';
import {buildFractionProduct, fractionProductDomain, selectFractionProductOperands} from '../fraction-product-domain.ts';
import {admittedNumberPartition} from '../candidate-number-partition.ts';
import {admittedPartitions, FractionProductsGeneratorSchema, type FractionProductsGeneratorConfig} from './spec.ts';

export class FractionProductsGenerator implements ProblemGenerator<FractionProductProblem, FractionProductsGeneratorConfig> {
    type: AbstractProblem['type'] = 'fraction';
    schema = FractionProductsGeneratorSchema;

    generate(config: FractionProductsGeneratorConfig): ProblemStub<FractionProductProblem> {
        validateConfigFields('fraction-products', config, ['numberProfile']);
        const profile = admittedNumberPartition(config.numberProfile!, admittedPartitions, 'fraction-products');
        const domain = fractionProductDomain('derivation', profile.shape, createCanonicalNumericRange(profile.upper));
        const rows = profile.candidateIndices.map(index => domain[index]!);
        return {data: buildFractionProduct(selectFractionProductOperands(rows, random()), profile.shape, random() < 0.5 ? 'ribbon' : 'rope')};
    }
}
