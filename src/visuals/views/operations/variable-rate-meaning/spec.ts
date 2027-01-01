import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'variable-rate-meaning';
const presentation = [Ability.Interpretation, Ability.TextualReception];
const formats = [
    [[Scope.SymbolicAlgebraicRepresentation], 'formula'],
    [[Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Scope.SingleFrameOfReference, Ability.VisualReception], 'graph']
] as const;
const alternatives = formats.map(([labels]) => labels);
export const spec: ViewSpec = {
    viewId,
    generalLabels: presentation,
    compatibility: [requireTargetLabels(viewId, [Area.DerivativeFunction, Area.FunctionSign, ...presentation])]
};
export const VariableRateMeaningViewSchema = {
    format: [[...new Set(alternatives.flat())], selectExactLabelSetMap(formats), alternatives]
} as const;
export type VariableRateMeaningViewConfig = ConfigFromSchema<typeof VariableRateMeaningViewSchema>;
