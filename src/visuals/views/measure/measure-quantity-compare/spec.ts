import {Ability, Scope} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const relations = [Scope.Greater, Scope.Less, Scope.Equal];

export const spec: ViewSpec = {
    viewId: 'measure-quantity-compare',
    generalLabels: [Scope.ArabicNumerals, Ability.ProcedureExecution],
    compatibility: [{
        id: 'compare-like-unit-amounts',
        dependencies: relations.map(label => ({scope: 'generator', label})),
        predicate: labels => relations.some(label => labels.exact('generator', label))
    }]
};

export const MeasureQuantityCompareViewSchema = {} as const;
export type MeasureQuantityCompareViewConfig = ConfigFromSchema<typeof MeasureQuantityCompareViewSchema>;
