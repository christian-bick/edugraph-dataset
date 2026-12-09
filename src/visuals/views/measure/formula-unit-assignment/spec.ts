import {Ability, Scope} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'formula-unit-assignment',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.Formalization]
};

export const FormulaUnitAssignmentViewSchema = {} as const;
export type FormulaUnitAssignmentViewConfig = ConfigFromSchema<typeof FormulaUnitAssignmentViewSchema>;
