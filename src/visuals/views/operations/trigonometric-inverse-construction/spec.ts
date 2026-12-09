import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'trigonometric-inverse-construction', generalLabels: [Ability.ConceptDerivation],
    compatibility: [requireTargetLabels('derive-a-monotone-inverse-branch', [Area.FunctionMonotonicity, Area.FunctionInversion, Ability.ConceptDerivation])]};
export const TrigonometricInverseConstructionViewSchema = {} as const;
export type TrigonometricInverseConstructionViewConfig = ConfigFromSchema<typeof TrigonometricInverseConstructionViewSchema>;
