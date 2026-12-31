import {Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../lib/resolvers.ts';
import {weightedNumberField} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {divisionChoices, divisionNumberProfiles} from './number-profiles.ts';

export const spec: GeneratorSpec = {
    generatorId: 'fraction-division-relations',
    generalLabels: [Area.Division, Scope.NumbersWithoutNegatives, Scope.TwoOperands]
};

const restrictions = [
    {whenNone: [Area.Multiplication], alternatives: divisionChoices.withoutMultiplication},
    {whenAll: [Area.Multiplication], alternatives: divisionChoices.withMultiplication},
    {whenAll: [Scope.ProperFractions], alternatives: divisionChoices.proper},
    {whenAll: [Scope.ImproperFractions], whenNone: [Scope.ProperFractions],
        alternatives: divisionChoices.improper},
    // The common-part tick is always unit-sized. It cannot supply the unit operand of a unit-division target.
    {whenAll: [Scope.UnitFractions], whenNone: [Scope.ProperFractions, Scope.ImproperFractions], alternatives: []},
    // Fixed denominations and the common tick scale never establish a relation between two original operands.
    {whenAll: [Scope.CommonDenominator], alternatives: divisionChoices.commonDenominator},
    {whenAll: [Scope.RelatedFractions], alternatives: divisionChoices.related},
    {whenAll: [Scope.IntegerNumbers], whenNone: [Scope.FractionNumbers], relation: 'capability' as const, alternatives: []}
];

export const FractionDivisionRelationsGeneratorSchema = {
    numberProfile: weightedNumberField(divisionNumberProfiles, restrictions),
    withEquation: [[Area.Equation], hasLabel(Area.Equation)]
} as const;
export type FractionDivisionRelationsGeneratorConfig = ConfigFromSchema<typeof FractionDivisionRelationsGeneratorSchema>;
