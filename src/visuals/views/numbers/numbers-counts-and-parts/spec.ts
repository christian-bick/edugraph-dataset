import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'numbers-counts-and-parts',
    generalLabels: [Area.IntegerNotation, Area.FractionNotation, Scope.ArabicNumerals,
        Ability.Formalization, Ability.TextualReception],
    compatibility: [requireTargetLabels('write-count-and-measured-part-of-unit', [
        Area.IntegerNotation, Area.FractionNotation, Scope.IntegerNumbers, Scope.FractionNumbers,
        Ability.Formalization, Ability.TextualReception
    ])]
};

export const NumbersCountsAndPartsViewSchema = {} as const;
export type NumbersCountsAndPartsViewConfig = ConfigFromSchema<typeof NumbersCountsAndPartsViewSchema>;
