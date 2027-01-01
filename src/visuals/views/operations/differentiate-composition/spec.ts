import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'differentiate-composition';
const presentation = [Ability.ProcedureExecution, Scope.SymbolicAlgebraicRepresentation];

export const spec: ViewSpec = {
    viewId,
    generalLabels: presentation,
    compatibility: [requireTargetLabels(viewId, [Area.ChainRule, Area.FunctionComposition, ...presentation])]
};

export const DifferentiateCompositionViewSchema = {} as const;
export type DifferentiateCompositionViewConfig = ConfigFromSchema<typeof DifferentiateCompositionViewSchema>;
