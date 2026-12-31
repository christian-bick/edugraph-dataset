import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const countingAbilities = [Ability.ProcedureExecution, Ability.VisualArticulation];

export const spec: ViewSpec = {
    viewId: 'systematic-list-and-count',
    generalLabels: [Scope.ArabicNumerals, ...countingAbilities],
    compatibility: [requireTargetLabels('systematically-represent-and-count-every-pair', [
        Area.ExhaustiveEnumeration, Area.FiniteSetCardinality, ...countingAbilities
    ])]
};

export const SystematicListAndCountViewSchema = {} as const;
export type SystematicListAndCountViewConfig = ConfigFromSchema<typeof SystematicListAndCountViewSchema>;
