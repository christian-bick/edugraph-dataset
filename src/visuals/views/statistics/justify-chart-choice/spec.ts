import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.DataRepresentation, Ability.ProcedureApplicability, Ability.TextualArticulation];
export const spec: ViewSpec = {viewId: 'justify-chart-choice', generalLabels: claims,
    compatibility: [requireTargetLabels('request-chart-choice-and-justification', [Area.StatisticalVariable, ...claims])]};
export const JustifyChartChoiceViewSchema = {} as const;
export type JustifyChartChoiceViewConfig = ConfigFromSchema<typeof JustifyChartChoiceViewSchema>;
