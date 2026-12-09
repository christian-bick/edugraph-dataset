import {Ability, Scope} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'formula-unit-meaning',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.Interpretation]
};

export const FormulaUnitMeaningViewSchema = {} as const;
export type FormulaUnitMeaningViewConfig = ConfigFromSchema<typeof FormulaUnitMeaningViewSchema>;
