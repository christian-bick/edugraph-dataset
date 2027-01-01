import {Ability, Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const taskLabels = [Scope.GraphicalAlgebraicRepresentation, Scope.TabularAlgebraicRepresentation,
    Scope.VerbalAlgebraicRepresentation, Ability.TextualReception, Ability.VisualArticulation];

export const spec: ViewSpec = {
    viewId: 'function-record-construction',
    generalLabels: [...taskLabels, Scope.ArabicNumerals, Scope.Base10, Scope.CartesianCoordinateSystem, Scope.SingleFrameOfReference],
    compatibility: [requireTargetLabels('build-function-records-from-a-verbal-rule', [Area.NumericFunction, ...taskLabels])]
};

export const FunctionRecordConstructionViewSchema = {
    digital: [[Scope.DigitalGraphingTool], hasLabel(Scope.DigitalGraphingTool)]
} as const;

export type FunctionRecordConstructionViewConfig = ConfigFromSchema<typeof FunctionRecordConstructionViewSchema>;
