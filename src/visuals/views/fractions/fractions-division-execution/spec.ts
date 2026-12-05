import {Ability, Area, Scope} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'fractions-division-execution',
    generalLabels: [Ability.ProcedureExecution, Scope.ArabicNumerals, Scope.Base10, Scope.BarModel],
    compatibility: [{
        id: 'fraction-division-execution-requested-check',
        description: 'Include a multiplication check when it is part of the target task.',
        dependencies: [{scope: 'generator', label: Area.Multiplication}, {scope: 'target', label: Area.Multiplication}],
        predicate: labels => !labels.has('generator', Area.Multiplication) || labels.exact('target', Area.Multiplication)
    }]
};

export const FractionsDivisionExecutionViewSchema = {} as const;
export type FractionsDivisionExecutionViewConfig = ConfigFromSchema<typeof FractionsDivisionExecutionViewSchema>;
