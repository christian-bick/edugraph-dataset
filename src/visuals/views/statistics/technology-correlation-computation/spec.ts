import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const tools = [[Scope.NumericalCalculator, 'calculator'], [Scope.Spreadsheet, 'spreadsheet'], [Scope.StatisticalTool, 'software']] as const;
export const spec: ViewSpec = {viewId: 'technology-correlation-computation', generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('compute-pearson-with-technology', [Area.PearsonCorrelation, Ability.ProcedureExecution])]};
export const TechnologyCorrelationComputationViewSchema = {tool: [tools.map(([label]) => label), selectExactLabelMap(tools)]} as const;
export type TechnologyCorrelationComputationViewConfig = ConfigFromSchema<typeof TechnologyCorrelationComputationViewSchema>;
