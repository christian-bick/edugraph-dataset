import {Ability, Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Scope.TabularAlgebraicRepresentation,
    Ability.Interpretation, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'compare-changing-rates',
    generalLabels: claims,
    compatibility: [requireTargetLabels('compare-changing-rates', [Area.NumericFunction, Area.AffineExpressionDependence,
        Area.AverageRateOfChange, ...claims])]
};
export const CompareChangingRatesViewSchema = {
    digital: [[Scope.DigitalGraphingTool], hasLabel(Scope.DigitalGraphingTool)]
} as const;
export type CompareChangingRatesViewConfig = ConfigFromSchema<typeof CompareChangingRatesViewSchema>;
