import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'meaning-of-accumulation';
const formats = [
    [[Scope.SymbolicAlgebraicRepresentation], 'formula'],
    [[Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Scope.SingleFrameOfReference, Ability.VisualReception], 'graph']
] as const;
const alternatives = formats.map(([labels]) => labels);
const task = [Ability.ResultInterpretation, Ability.TextualReception];
export const spec: ViewSpec = {
    viewId,
    generalLabels: task,
    compatibility: [requireTargetLabels(viewId, [Area.DefiniteIntegral, ...task])]
};
export const MeaningOfAccumulationViewSchema = {
    format: [[...new Set(alternatives.flat())], selectExactLabelSetMap(formats), alternatives]
} as const;
export type MeaningOfAccumulationViewConfig = ConfigFromSchema<typeof MeaningOfAccumulationViewSchema>;
