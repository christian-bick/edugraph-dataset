import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'extraneous-solution-example',
    generalLabels: [Scope.ConstructedCaseEvidence, Ability.ConceptSpecification, Ability.ProcedureUnderstanding],
    compatibility: [requireTargetLabels('extraneous-solution-example', [Area.ConstraintTransformationLogic, Area.RelationSatisfaction, Scope.SingleVariable, Scope.ConstructedCaseEvidence, Ability.ConceptSpecification, Ability.ProcedureUnderstanding])]
};
export const ExtraneousSolutionExampleViewSchema = {} as const;
export type ExtraneousSolutionExampleViewConfig = ConfigFromSchema<typeof ExtraneousSolutionExampleViewSchema>;
