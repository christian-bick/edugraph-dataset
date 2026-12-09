import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'normal-area-percentages',
    generalLabels: [Ability.ProcedureExecution, Ability.ResultInterpretation],
    compatibility: [requireTargetLabels('normal-area-percentages', [
        Area.NormalDistribution, Area.CumulativeDistributionFunction, Area.PercentageEquivalence, Ability.ProcedureExecution, Ability.ResultInterpretation
    ])]
};
const options = [
    [[Scope.NumericalCalculator], 'calculator'],
    [[Scope.Spreadsheet], 'spreadsheet'],
    [[Scope.DataTable], 'cumulative table']
] as const;
const labelSets = options.map(([labels]) => labels);
export const NormalAreaPercentagesViewSchema = {
    technology: [[...new Set(labelSets.flat())], selectExactLabelSetMap(options), labelSets]
} as const;
export type NormalAreaPercentagesViewConfig = ConfigFromSchema<typeof NormalAreaPercentagesViewSchema>;
