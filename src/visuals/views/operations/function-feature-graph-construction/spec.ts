import {Ability,Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims=[Scope.SymbolicAlgebraicRepresentation,Scope.GraphicalAlgebraicRepresentation,Scope.CartesianCoordinateSystem,Ability.VisualArticulation];
export const spec:ViewSpec={viewId:'function-feature-graph-construction',generalLabels:claims,
    compatibility:[requireTargetLabels('construct-function-features-from-a-symbolic-rule',claims)]};
export const FunctionFeatureGraphConstructionViewSchema={technology:[[Scope.DigitalGraphingTool],hasLabel(Scope.DigitalGraphingTool)]} as const;
export type FunctionFeatureGraphConstructionViewConfig=ConfigFromSchema<typeof FunctionFeatureGraphConstructionViewSchema>;
