import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'function-transform-case-investigation',
    generalLabels: [Scope.GraphicalAlgebraicRepresentation, Scope.DigitalGraphingTool, Ability.InductiveReasoning, Ability.VisualArticulation],
    compatibility: [requireTargetLabels('function-transform-case-investigation-task', [Area.FunctionTransformation, Scope.DigitalGraphingTool, Ability.InductiveReasoning, Ability.VisualArticulation])]};
export const FunctionTransformCaseInvestigationViewSchema = {} as const;
export type FunctionTransformCaseInvestigationViewConfig = ConfigFromSchema<typeof FunctionTransformCaseInvestigationViewSchema>;
