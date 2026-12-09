import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const rational = [Area.RationalExpressionDependence, Scope.ClearingDenominators] as const;
const radical = [Area.Radicand, Area.Root] as const;
const example = [Area.ConstraintTransformationLogic, Area.RelationSatisfaction] as const;
const profiles = [
    [[Area.EquationSolving, ...rational], 'rational'],
    [[Area.EquationSolving, ...radical], 'radical'],
    [[Area.EquationSolving, ...radical, Scope.SquaringBothSides], 'square'],
    [[...example, ...rational], 'denominator-example'],
    [[...example, Area.Radicand, Scope.SquaringBothSides], 'squaring-example'],
    [[Area.AlgebraicModeling, Area.Equation, Area.EquationSolving, Area.RationalExpressionDependence], 'upstream-trip']
] as const;
const choices = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'restricted-domain-equations',
    generalLabels: [Scope.SingleVariable]
};
export const RestrictedDomainEquationsGeneratorSchema = {
    relation: [Array.from(new Set(choices.flat())), selectExactLabelSetMap(profiles), choices]
} as const;
export type RestrictedDomainEquationsGeneratorConfig = ConfigFromSchema<typeof RestrictedDomainEquationsGeneratorSchema>;
