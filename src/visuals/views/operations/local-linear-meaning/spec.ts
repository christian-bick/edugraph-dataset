import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'local-linear-meaning';
const presentation = [Scope.SymbolicAlgebraicRepresentation, Ability.Interpretation];
export const spec: ViewSpec = {
    viewId,
    generalLabels: presentation,
    compatibility: [requireTargetLabels(viewId, [Area.InstantaneousRateOfChange, Area.LinearApproximation, ...presentation])]
};
export const LocalLinearMeaningViewSchema = {} as const;
export type LocalLinearMeaningViewConfig = ConfigFromSchema<typeof LocalLinearMeaningViewSchema>;
