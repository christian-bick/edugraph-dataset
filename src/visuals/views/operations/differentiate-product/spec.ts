import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'differentiate-product';
const presentation = [Ability.ProcedureExecution, Scope.SymbolicAlgebraicRepresentation];

export const spec: ViewSpec = {
    viewId,
    generalLabels: presentation,
    compatibility: [requireTargetLabels(viewId, [Area.ProductRule, ...presentation])]
};

export const DifferentiateProductViewSchema = {} as const;
export type DifferentiateProductViewConfig = ConfigFromSchema<typeof DifferentiateProductViewSchema>;
