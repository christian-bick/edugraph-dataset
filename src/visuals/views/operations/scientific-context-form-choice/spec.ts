import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'scientific-context-form-choice',
    generalLabels: [Scope.ScientificExponentNotation, Scope.ArabicNumerals, Scope.Base10, Scope.TwoOperands,
        Ability.ProcedureApplicability, Ability.Formalization, Ability.TextualReception],
    compatibility: [
        requireTargetLabels('express-equivalent-notation-for-context', [
            Area.DecimalNotation, Area.Exponentiation, Scope.ScientificExponentNotation,
            Ability.ProcedureApplicability, Ability.Formalization, Ability.TextualReception
        ]),
        {
            id: 'exact-decimal-and-power-of-ten',
            dependencies: [{scope: 'generator', label: Area.DecimalNotation}],
            predicate: labels => labels.exact('generator', Area.DecimalNotation)
        }
    ]
};

export const ScientificContextFormChoiceViewSchema = {} as const;
export type ScientificContextFormChoiceViewConfig = ConfigFromSchema<typeof ScientificContextFormChoiceViewSchema>;
