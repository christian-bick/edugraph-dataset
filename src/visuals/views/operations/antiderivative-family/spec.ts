import {Ability, Area, Scope} from 'edugraph-ts';
import {rejectTargetLabels, requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'antiderivative-family';
const presentation = [Ability.ProcedureExecution, Scope.SymbolicAlgebraicRepresentation];

export const spec: ViewSpec = {
    viewId,
    generalLabels: presentation,
    compatibility: [requireTargetLabels(viewId, [Area.Antidifferentiation, ...presentation]),
        rejectTargetLabels('indefinite-antiderivative-family', [Area.DefiniteIntegral])]
};
export const AntiderivativeFamilyViewSchema = {} as const;
export type AntiderivativeFamilyViewConfig = ConfigFromSchema<typeof AntiderivativeFamilyViewSchema>;
