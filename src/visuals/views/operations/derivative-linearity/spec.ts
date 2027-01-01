import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'derivative-linearity';
const presentation = [Ability.ProcedureExecution, Scope.SymbolicAlgebraicRepresentation];

export const spec: ViewSpec = {
    viewId,
    generalLabels: presentation,
    compatibility: [requireTargetLabels(viewId, [Area.DerivativeLinearity, ...presentation])]
};

export const DerivativeLinearityViewSchema = {} as const;
export type DerivativeLinearityViewConfig = ConfigFromSchema<typeof DerivativeLinearityViewSchema>;
