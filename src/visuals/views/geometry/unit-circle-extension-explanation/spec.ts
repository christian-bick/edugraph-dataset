import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.ConceptGeneralization, Scope.CartesianCoordinateSystem];
export const spec: ViewSpec = {
    viewId: 'unit-circle-extension-explanation',
    generalLabels: claims,
    compatibility: [requireTargetLabels('unit-circle-extension-explanation', [Area.FunctionDomain, ...claims])]
};
export const UnitCircleExtensionExplanationViewSchema = {} as const;
export type UnitCircleExtensionExplanationViewConfig = ConfigFromSchema<typeof UnitCircleExtensionExplanationViewSchema>;
