import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'fundamental-theorem-statement',
    generalLabels: [Ability.Formalization],
    compatibility: [requireTargetLabels('fundamental-theorem-statement', [Area.FundamentalTheoremOfAlgebra, Scope.ComplexNumbers, Ability.Formalization])]
};
export const FundamentalTheoremStatementViewSchema = {} as const;
export type FundamentalTheoremStatementViewConfig = ConfigFromSchema<typeof FundamentalTheoremStatementViewSchema>;
