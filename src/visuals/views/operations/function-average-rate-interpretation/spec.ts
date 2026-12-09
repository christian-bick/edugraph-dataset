import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'function-average-rate-interpretation',
    generalLabels: [Ability.ResultInterpretation, Ability.TextualReception],
    compatibility: [requireTargetLabels('function-average-rate-interpretation', [
        Area.AverageRateOfChange, Ability.ResultInterpretation
    ])]
};
const options = [
    [[Scope.SymbolicAlgebraicRepresentation], 'formula'], [[Scope.TabularAlgebraicRepresentation], 'table']
] as const;
const labelSets = options.map(([labels]) => labels);
export const FunctionAverageRateInterpretationViewSchema = {
    presentation: [[...new Set(labelSets.flat())], selectExactLabelSetMap(options), labelSets]
} as const;
export type FunctionAverageRateInterpretationViewConfig = ConfigFromSchema<typeof FunctionAverageRateInterpretationViewSchema>;
