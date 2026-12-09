import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'linear-system-matrix-form';
export const spec: ViewSpec = {
    viewId, generalLabels: [Area.MatrixNotation, Scope.SymbolicAlgebraicRepresentation, Ability.Formalization],
    compatibility: [requireTargetLabels(viewId, [Area.SystemOfEquations, Area.MatrixSystemRepresentation, Ability.Formalization])]
};
export const LinearSystemMatrixFormViewSchema = {} as const;
export type LinearSystemMatrixFormViewConfig = ConfigFromSchema<typeof LinearSystemMatrixFormViewSchema>;
