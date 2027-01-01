import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.Interpretation, Ability.TextualArticulation, Ability.VisualReception];
const representations = [
    [[Scope.TabularAlgebraicRepresentation], 'table'],
    [[Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem, Scope.SingleFrameOfReference], 'plot']
] as const;
const choices = representations.map(([labels]) => labels);

export const spec: ViewSpec = {
    viewId: 'function-record-description',
    generalLabels: [Scope.ArabicNumerals, Scope.Base10, Scope.VerbalAlgebraicRepresentation, ...abilities],
    compatibility: [
        requireTargetLabels('describe-quantities-in-a-function-record', [
            Area.NumericFunction, Area.DependentVariable, Area.IndependentVariable, Scope.VerbalAlgebraicRepresentation, ...abilities
        ])
    ]
};

export const FunctionRecordDescriptionViewSchema = {
    representation: [choices.flat(), selectExactLabelSetMap(representations), choices]
} as const;

export type FunctionRecordDescriptionViewConfig = ConfigFromSchema<typeof FunctionRecordDescriptionViewSchema>;
