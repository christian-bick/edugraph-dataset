import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const inputFormats = [
    [[Scope.RationalNumbers, Scope.MultipleOperands], false],
    [[Scope.DecimalNumbers, Scope.FourOperands], true],
    [[Scope.DecimalNumbers, Scope.FourOperands, Scope.DecimalDividend], true]
] as const;

export const spec: ViewSpec = {
    viewId: 'scientific-notation-calculation',
    generalLabels: [Scope.ScientificExponentNotation, Scope.Base10, Ability.ProcedureExecution],
    compatibility: [{
        id: 'preserve-scientific-input-format',
        dependencies: [{scope: 'target', label: Scope.DecimalNumbers}, {scope: 'view', label: Scope.DecimalNumbers}],
        predicate: context => context.has('target', Scope.DecimalNumbers) === context.exact('view', Scope.DecimalNumbers)
    }, {
        id: 'mixed-decimal-dividend',
        dependencies: [{scope: 'generator', label: Area.Division}, {scope: 'view', label: Scope.DecimalNumbers},
            {scope: 'view', label: Scope.DecimalDividend}],
        predicate: context => context.exact('view', Scope.DecimalDividend)
            === (context.exact('generator', Area.Division) && context.exact('view', Scope.DecimalNumbers))
    }]
};
export const ScientificNotationCalculationViewSchema = {
    mixedNotation: [[Scope.DecimalNumbers, Scope.RationalNumbers, Scope.FourOperands, Scope.MultipleOperands, Scope.DecimalDividend],
        selectExactLabelSetMap(inputFormats), inputFormats.map(([labels]) => labels)]
} as const;
export type ScientificNotationCalculationViewConfig = ConfigFromSchema<typeof ScientificNotationCalculationViewSchema>;
