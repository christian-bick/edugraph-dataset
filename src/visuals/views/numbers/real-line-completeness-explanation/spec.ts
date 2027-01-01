import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'real-line-completeness-explanation';
const presentation = [Ability.ConceptGeneralization, Scope.Numberline];

export const spec: ViewSpec = {
    viewId,
    generalLabels: presentation,
    compatibility: [requireTargetLabels(viewId, [Area.NestedIntervalCompleteness, ...presentation])]
};

export const RealLineCompletenessExplanationViewSchema = {} as const;
export type RealLineCompletenessExplanationViewConfig = ConfigFromSchema<typeof RealLineCompletenessExplanationViewSchema>;
