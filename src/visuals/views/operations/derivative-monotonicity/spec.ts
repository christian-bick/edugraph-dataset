import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'derivative-monotonicity';
const presentation = [Ability.DeductiveReasoning, Scope.SymbolicAlgebraicRepresentation];

export const spec: ViewSpec = {
    viewId,
    generalLabels: presentation,
    compatibility: [requireTargetLabels(viewId, [Area.FirstDerivativeMonotonicityTest, Area.FunctionMonotonicity, ...presentation])]
};
export const DerivativeMonotonicityViewSchema = {} as const;
export type DerivativeMonotonicityViewConfig = ConfigFromSchema<typeof DerivativeMonotonicityViewSchema>;
