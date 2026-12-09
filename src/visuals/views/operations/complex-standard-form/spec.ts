import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'complex-standard-form',
    generalLabels: [Ability.Formalization],
    compatibility: [requireTargetLabels('complex-standard-form', [Area.ComplexNumberStructure, Scope.ComplexNumbers, Ability.Formalization])]
};
export const ComplexStandardFormViewSchema = {} as const;
export type ComplexStandardFormViewConfig = ConfigFromSchema<typeof ComplexStandardFormViewSchema>;
