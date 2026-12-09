import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const relations = [
    [[Area.PolynomialRemainderTheorem, Area.PolynomialFactorTheorem], 'linear-identity'],
    [[Area.PolynomialRemainderTheorem, Area.NumericSubstitution], 'linear-evaluation'],
    [[Area.PolynomialFactorTheorem], 'linear-divisibility'],
    [[Area.PolynomialDivision, Area.RationalExpressionDependence], 'rational-decomposition']
] as const;
const choices = relations.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'polynomial-division-relations',
    generalLabels: [Scope.SingleVariable]
};
export const PolynomialDivisionRelationsGeneratorSchema = {
    relation: [Array.from(new Set(choices.flat())), selectExactLabelSetMap(relations), choices]
} as const;
export type PolynomialDivisionRelationsGeneratorConfig = ConfigFromSchema<typeof PolynomialDivisionRelationsGeneratorSchema>;
