import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'write-line-parametrization', generalLabels: [Ability.Formalization],
    compatibility: [requireTargetLabels('parametrize-a-line-through-two-points', [Area.LineParametrization, Area.VectorComponents, Ability.Formalization])]};
export const WriteLineParametrizationViewSchema = {} as const;
export type WriteLineParametrizationViewConfig = ConfigFromSchema<typeof WriteLineParametrizationViewSchema>;
