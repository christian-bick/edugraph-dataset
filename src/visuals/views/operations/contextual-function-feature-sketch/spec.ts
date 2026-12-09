import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const features = [Area.FunctionZeros, Area.FunctionValueAtZero, Area.FunctionMonotonicity, Area.FunctionSign, Area.FunctionExtrema, Area.FunctionSymmetry, Area.FunctionEndBehavior, Area.FunctionPeriodicity];
export const spec: ViewSpec = {
    viewId: 'contextual-function-feature-sketch',
    generalLabels: [Ability.TextualReception, Ability.VisualArticulation, Scope.VerbalAlgebraicRepresentation, Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem],
    compatibility: [
        requireTargetLabels('contextual-function-feature-sketch', [Area.NumericFunction, Ability.TextualReception, Ability.VisualArticulation, Scope.VerbalAlgebraicRepresentation, Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem]),
        {
            id: 'target-requests-contextual-feature',
            dependencies: features.map(label => ({scope: 'target' as const, label})),
            predicate: context => features.some(label => context.exact('target', label))
        }
    ]
};
export const ContextualFunctionFeatureSketchViewSchema = {} as const;
export type ContextualFunctionFeatureSketchViewConfig = ConfigFromSchema<typeof ContextualFunctionFeatureSketchViewSchema>;
