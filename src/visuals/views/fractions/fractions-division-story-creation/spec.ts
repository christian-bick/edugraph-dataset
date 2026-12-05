import {Ability, Area, Scope} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'fractions-division-story-creation',
    generalLabels: [Ability.TextualArticulation, Scope.ArabicNumerals, Scope.Base10],
    compatibility: [{
        id: 'fraction-division-story-relation',
        description: 'Construct a division story. Only equal-share stories display the optional inverse relation.',
        dependencies: [Area.Equation, Area.Multiplication, Scope.FractionDividend]
            .map(label => ({scope: 'generator' as const, label})),
        predicate: labels => !labels.has('generator', Area.Equation)
            && (!labels.has('generator', Area.Multiplication) || labels.exact('generator', Scope.FractionDividend))
    }]
};

export const FractionsDivisionStoryCreationViewSchema = {} as const;
export type FractionsDivisionStoryCreationViewConfig = ConfigFromSchema<typeof FractionsDivisionStoryCreationViewSchema>;
