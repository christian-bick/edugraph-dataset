import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'instantaneous-rate-meaning';
const presentation = [Scope.SymbolicAlgebraicRepresentation, Ability.ResultInterpretation, Ability.TextualReception];
export const spec: ViewSpec = {
    viewId,
    generalLabels: presentation,
    compatibility: [requireTargetLabels(viewId, [Area.InstantaneousRateOfChange, ...presentation])]
};
export const InstantaneousRateMeaningViewSchema = {} as const;
export type InstantaneousRateMeaningViewConfig = ConfigFromSchema<typeof InstantaneousRateMeaningViewSchema>;
