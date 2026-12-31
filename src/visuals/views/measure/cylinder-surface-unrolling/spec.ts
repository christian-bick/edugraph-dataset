import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'cylinder-surface-unrolling',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [
        requireTargetLabels('calculate-a-cylindrical-surface', [
            Area.RightCircularCylinder, Area.SurfaceAreaCalculation, Area.CircumferenceCalculation, Ability.ProcedureExecution
        ])
    ]
};

export const CylinderSurfaceUnrollingViewSchema = {} as const;
export type CylinderSurfaceUnrollingViewConfig = ConfigFromSchema<typeof CylinderSurfaceUnrollingViewSchema>;
