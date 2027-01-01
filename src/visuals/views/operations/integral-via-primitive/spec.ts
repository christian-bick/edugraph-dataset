import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'integral-via-primitive';
const presentation = [Ability.ProcedureExecution, Scope.SymbolicAlgebraicRepresentation];

export const spec: ViewSpec = {
    viewId,
    generalLabels: presentation,
    compatibility: [requireTargetLabels(viewId, [Area.Antidifferentiation, Area.DefiniteIntegral, Area.FundamentalTheoremOfCalculus, ...presentation])]
};
export const IntegralViaPrimitiveViewSchema = {} as const;
export type IntegralViaPrimitiveViewConfig = ConfigFromSchema<typeof IntegralViaPrimitiveViewSchema>;
