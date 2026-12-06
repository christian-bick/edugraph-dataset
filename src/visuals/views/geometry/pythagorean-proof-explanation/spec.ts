import {Ability} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'pythagorean-proof-explanation',
    generalLabels: [Ability.DeductiveReasoning, Ability.TextualArticulation]
};
export const PythagoreanProofExplanationViewSchema = {} as const;
export type PythagoreanProofExplanationViewConfig = ConfigFromSchema<typeof PythagoreanProofExplanationViewSchema>;
