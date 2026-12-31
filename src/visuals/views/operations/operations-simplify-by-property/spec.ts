import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.ProcedureApplicability, Ability.ProcedureExecution];
const supportedWidths = [Scope.SingleDigitLargestOperand, Scope.TwoDigitLargestOperand];
const otherOperandDomains = [Scope.NumbersWithZero, Scope.MultiplesOf10];

export const spec: ViewSpec = {
    viewId: 'operations-simplify-by-property',
    generalLabels: [Scope.ArabicNumerals, ...abilities],
    compatibility: [
        requireTargetLabels('simplify-by-arithmetic-property', abilities),
        {
            id: 'strategic-property-operand-domain',
            description: 'The producer selects suitable operands in its positive through-100 one- and two-digit profiles.',
            dependencies: [Scope.NumbersSmaller100, ...supportedWidths, ...otherOperandDomains]
                .map(label => ({scope: 'generator' as const, label})),
            predicate: labels => labels.exact('generator', Scope.NumbersSmaller100)
                && supportedWidths.some(label => labels.exact('generator', label))
                && otherOperandDomains.every(label => !labels.exact('generator', label))
        }
    ]
};

export const OperationsSimplifyByPropertyViewSchema = {} as const;
export type OperationsSimplifyByPropertyViewConfig = ConfigFromSchema<typeof OperationsSimplifyByPropertyViewSchema>;
