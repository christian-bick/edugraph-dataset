import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'formula-subject-rearrangement',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('formula-subject-rearrangement', [
        Area.Parameter, Area.ConstraintTransformationLogic, Scope.SingleVariable, Ability.ProcedureExecution
    ])]
};
export const FormulaSubjectRearrangementViewSchema = {} as const;
export type FormulaSubjectRearrangementViewConfig = ConfigFromSchema<typeof FormulaSubjectRearrangementViewSchema>;
