import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.ProbabilityRepresentation, Ability.VisualReception, Ability.ResultInterpretation, Ability.TextualArticulation];
export const spec: ViewSpec = {viewId: 'risk-graphic-interpretation', generalLabels: claims,
    compatibility: [requireTargetLabels('interpret-reference-group-and-probability', [Area.ProbabilityEvent, ...claims])]};
export const RiskGraphicInterpretationViewSchema = {} as const;
export type RiskGraphicInterpretationViewConfig = ConfigFromSchema<typeof RiskGraphicInterpretationViewSchema>;
