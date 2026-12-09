import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'plane-map-function-explanation',
    generalLabels: claims,
    compatibility: [requireTargetLabels('plane-map-function-explanation', [Scope.TwoDimensional, ...claims, Area.FunctionCorrespondence, Area.FunctionDomain, Area.FunctionCodomain])]
};
export const PlaneMapFunctionExplanationViewSchema = {} as const;
export type PlaneMapFunctionExplanationViewConfig = ConfigFromSchema<typeof PlaneMapFunctionExplanationViewSchema>;
