import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'derivative-local-extrema';
const presentation = [Ability.DeductiveReasoning, Scope.SymbolicAlgebraicRepresentation];

export const spec: ViewSpec = {
    viewId,
    generalLabels: presentation,
    compatibility: [requireTargetLabels(viewId, [Area.FirstDerivativeExtremumTest, Area.FunctionCriticalPoints, Area.FunctionExtrema, ...presentation])]
};
export const DerivativeLocalExtremaViewSchema = {} as const;
export type DerivativeLocalExtremaViewConfig = ConfigFromSchema<typeof DerivativeLocalExtremaViewSchema>;
