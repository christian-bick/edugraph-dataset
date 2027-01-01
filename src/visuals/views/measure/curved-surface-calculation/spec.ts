import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const shapes = [Area.RightCircularCone, Area.Sphere];
export const spec: ViewSpec = {
    viewId: 'curved-surface-calculation', generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('calculate-a-cone-or-sphere-surface', [
        Area.SurfaceAreaCalculation, Area.Equation, Area.Pi, Ability.ProcedureExecution
    ]), {
        id: 'named-cone-or-sphere-surface',
        dependencies: shapes.flatMap(label => [{scope: 'target' as const, label}, {scope: 'generator' as const, label}]),
        predicate: labels => shapes.some(label => labels.exact('target', label) && labels.exact('generator', label))
    }]
};
export const CurvedSurfaceCalculationViewSchema = {} as const;
export type CurvedSurfaceCalculationViewConfig = ConfigFromSchema<typeof CurvedSurfaceCalculationViewSchema>;
