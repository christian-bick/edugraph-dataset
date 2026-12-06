import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'affine-parameter-determination-from-pairs',
    generalLabels: [Area.OrderedCoordinatePair, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('affine-parameter-determination-from-pairs-task', [
        Area.AffineExpressionDependence, Area.AverageRateOfChange, Area.ConstantTerm,
        Area.OrderedCoordinatePair, Ability.ProcedureExecution
    ])]
};
export const AffineParameterDeterminationFromPairsViewSchema = {} as const;
export type AffineParameterDeterminationFromPairsViewConfig = ConfigFromSchema<typeof AffineParameterDeterminationFromPairsViewSchema>;
