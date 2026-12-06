import {Ability, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const tools = [[Scope.Numberline, 'numberline'], [Scope.NumericalCalculator, 'calculator']] as const;

export const spec: ViewSpec = {
    viewId: 'rational-tool-choice',
    generalLabels: [Scope.ArabicNumerals, Ability.ProcedureExecution, Ability.ProcedureApplicability],
    compatibility: [requireTargetLabels('choose-tool-for-linked-calculation', [Scope.MultiStep, Ability.ProcedureApplicability]), {
        id: 'tool-for-signed-change-count',
        dependencies: [{scope: 'view', label: Scope.Numberline},
            {scope: 'generator', label: Scope.ThreeOperands}, {scope: 'generator', label: Scope.FourOperands}],
        predicate: labels => labels.exact('view', Scope.Numberline)
            ? labels.exact('generator', Scope.ThreeOperands) : labels.exact('generator', Scope.FourOperands)
    }]
};

export const RationalToolChoiceViewSchema = {
    tool: [tools.map(([label]) => label), selectExactLabelMap(tools), tools.map(([label]) => [label])]
} as const;
export type RationalToolChoiceViewConfig = ConfigFromSchema<typeof RationalToolChoiceViewSchema>;
