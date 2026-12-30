import {Ability, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const tools = [
    [[Scope.Numberline, Scope.SingleFrameOfReference], 'numberline'],
    [[Scope.NumericalCalculator], 'calculator']
] as const;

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
    tool: [tools.flatMap(([labels]) => labels), selectExactLabelSetMap(tools), tools.map(([labels]) => labels)]
} as const;
export type RationalToolChoiceViewConfig = ConfigFromSchema<typeof RationalToolChoiceViewSchema>;
