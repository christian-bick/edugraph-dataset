import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.DisproofByCounterexample, Ability.DeductiveReasoning, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'irrational-root-counterexample',
    generalLabels: claims,
    compatibility: [requireTargetLabels('disprove-rational-closure-under-square-roots', [
        Area.OperationClosure, Area.NumberSystemRelations, Area.Root, Scope.IrrationalNumbers, ...claims
    ])]
};
export const IrrationalRootCounterexampleViewSchema = {} as const;
export type IrrationalRootCounterexampleViewConfig = ConfigFromSchema<typeof IrrationalRootCounterexampleViewSchema>;
