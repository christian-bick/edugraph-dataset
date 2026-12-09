import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.PolynomialRewriting], 'sum-of-cubes', 1],
    [[Area.DifferenceOfSquaresIdentity], 'difference-of-squares', 1],
    [[Area.BinomialSquareIdentities], 'binomial-square', 1],
    [[Area.FundamentalTheoremOfAlgebra], 'complete-factorization', 1]
] as const;
export const spec: GeneratorSpec = {generatorId: 'complex-polynomial-identity-relations', generalLabels: [Scope.ComplexNumbers]};
export const ComplexPolynomialIdentityRelationsGeneratorSchema = {
    relation: [profiles.flatMap<string>(([labels]) => labels), selectWeightedLabelSetMap(profiles, {restrictions: [{
        whenAll: [Area.PolynomialRewriting], relation: 'exact', alternatives: [[Area.PolynomialRewriting]]
    }]}), profiles.map(([labels]) => labels)]
} as const;
export type ComplexPolynomialIdentityRelationsGeneratorConfig = ConfigFromSchema<typeof ComplexPolynomialIdentityRelationsGeneratorSchema>;
