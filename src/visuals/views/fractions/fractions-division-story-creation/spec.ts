import {Ability, Area, Scope} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'fractions-division-story-creation',
    generalLabels: [Ability.TextualArticulation, Scope.ArabicNumerals, Scope.Base10],
    compatibility: [{
        id: 'fraction-division-story-relation',
        description: 'Construct a division story without an additional quantity-equation task.',
        dependencies: [{scope: 'generator', label: Area.Equation}],
        predicate: labels => !labels.has('generator', Area.Equation)
    }]
};

export const FractionsDivisionStoryCreationViewSchema = {} as const;
export type FractionsDivisionStoryCreationViewConfig = ConfigFromSchema<typeof FractionsDivisionStoryCreationViewSchema>;
