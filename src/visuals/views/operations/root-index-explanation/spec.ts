import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.Interpretation, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'root-index-explanation',
    generalLabels: [Scope.ArabicNumerals, Scope.Base10, ...claims],
    compatibility: [requireTargetLabels('explain-a-radicals-defining-power', [
        Area.Root, Area.RootIndex, Area.Exponentiation, Scope.IntegerNumbers, ...claims
    ])]
};

export const RootIndexExplanationViewSchema = {} as const;
export type RootIndexExplanationViewConfig = ConfigFromSchema<typeof RootIndexExplanationViewSchema>;
