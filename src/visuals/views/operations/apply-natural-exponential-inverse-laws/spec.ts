import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const generalLabels = [Ability.ProcedureExecution, Scope.SymbolicAlgebraicRepresentation];
export const spec: ViewSpec = {
    viewId: 'apply-natural-exponential-inverse-laws',
    generalLabels,
    compatibility: [requireTargetLabels('apply-natural-exponential-inverse-laws', [
        Area.Exponentiation, Area.Logarithm, Area.FunctionInversion, Scope.LogarithmsBaseE, Scope.PowersOfE, ...generalLabels
    ])]
};
export const ApplyNaturalExponentialInverseLawsViewSchema = {} as const;
export type ApplyNaturalExponentialInverseLawsViewConfig = ConfigFromSchema<typeof ApplyNaturalExponentialInverseLawsViewSchema>;
