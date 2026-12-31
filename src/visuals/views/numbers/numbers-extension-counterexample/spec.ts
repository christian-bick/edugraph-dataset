import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.DisproofByCounterexample, Ability.DeductiveReasoning, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'numbers-extension-counterexample',
    generalLabels: claims,
    compatibility: [requireTargetLabels('explain-a-number-system-counterexample', [
        Area.OperationClosure, Area.NumberSystemRelations, ...claims
    ])]
};

export const NumbersExtensionCounterexampleViewSchema = {} as const;
export type NumbersExtensionCounterexampleViewConfig = ConfigFromSchema<typeof NumbersExtensionCounterexampleViewSchema>;
