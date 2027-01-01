import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'elementary-derivative';
const presentation = [Ability.ProcedureExecution, Scope.SymbolicAlgebraicRepresentation];
const elementary = [Area.ConstantDerivativeIdentity, Area.PowerDerivativeIdentity,
    Area.ExponentialDerivativeIdentity, Area.TrigonometricDerivativeIdentities];

export const spec: ViewSpec = {
    viewId,
    generalLabels: presentation,
    compatibility: [requireTargetLabels(viewId, presentation), {
        id: 'elementary-identity',
        dependencies: elementary.map(label => ({scope: 'target' as const, label})),
        predicate: context => elementary.some(area => context.has('target', area))
    }]
};

export const ElementaryDerivativeViewSchema = {} as const;
export type ElementaryDerivativeViewConfig = ConfigFromSchema<typeof ElementaryDerivativeViewSchema>;
