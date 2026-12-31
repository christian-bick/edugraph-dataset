import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const factAreas = [Area.SubtractionThinkAddition, Area.Equation];

export const spec: ViewSpec = {
    viewId: 'operations-additive-fact-inversion',
    generalLabels: [Scope.ArabicNumerals, Ability.ProcedureInversion],
    compatibility: [
        requireTargetLabels('recover-difference-from-addition', [...factAreas, Ability.ProcedureInversion]),
        {
            id: 'given-addition-equality',
            dependencies: factAreas.map(label => ({scope: 'generator' as const, label})),
            predicate: labels => factAreas.every(label => labels.exact('generator', label))
        }
    ]
};

export const OperationsAdditiveFactInversionViewSchema = {} as const;
export type OperationsAdditiveFactInversionViewConfig = ConfigFromSchema<typeof OperationsAdditiveFactInversionViewSchema>;
