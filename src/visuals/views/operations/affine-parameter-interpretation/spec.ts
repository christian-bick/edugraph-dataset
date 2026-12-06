import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const forms = [
    [[Scope.TabularAlgebraicRepresentation], 'table'],
    [[Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem], 'graph']
] as const;
const alternatives = forms.map(([labels]) => labels);
export const spec: ViewSpec = {
    viewId: 'affine-parameter-interpretation',
    generalLabels: [Ability.Interpretation],
    compatibility: [requireTargetLabels('affine-parameter-interpretation-task', [
        Area.AffineExpressionDependence, Area.AverageRateOfChange, Area.ConstantTerm, Ability.Interpretation
    ])]
};
export const AffineParameterInterpretationViewSchema = {
    representation: [[...new Set(alternatives.flat())], selectExactLabelSetMap(forms), alternatives]
} as const;
export type AffineParameterInterpretationViewConfig = ConfigFromSchema<typeof AffineParameterInterpretationViewSchema>;
