import {Ability, Area, Scope} from 'edugraph-ts';
import {random} from '../../../../lib/random.ts';
import {hasLabel, ontologyNeutral} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const taskLabels = [Scope.GraphicalAlgebraicRepresentation, Scope.TabularAlgebraicRepresentation,
    Ability.VisualReception, Ability.VisualArticulation];
const givenPairs = [[0, 3], [1, 4], [0, 2], [2, 4]] as const;
const chooseGivenPairs = () => givenPairs[Math.floor(random() * givenPairs.length)];

export const spec: ViewSpec = {
    viewId: 'function-record-transfer',
    generalLabels: [...taskLabels, Scope.ArabicNumerals, Scope.Base10, Scope.CartesianCoordinateSystem, Scope.SingleFrameOfReference],
    compatibility: [requireTargetLabels('transfer-between-partial-function-records', [Area.NumericFunction, ...taskLabels])]
};

export const FunctionRecordTransferViewSchema = {
    digital: [[Scope.DigitalGraphingTool], hasLabel(Scope.DigitalGraphingTool)],
    givenPlot: ontologyNeutral(chooseGivenPairs)
} as const;

export type FunctionRecordTransferViewConfig = ConfigFromSchema<typeof FunctionRecordTransferViewSchema>;
