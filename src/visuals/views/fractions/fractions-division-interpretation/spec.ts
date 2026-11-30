import {Ability, Area, Scope} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'fractions-division-interpretation',
    generalLabels: [Ability.Interpretation, Scope.ArabicNumerals, Scope.Base10],
    compatibility: [{
        id: 'fraction-division-interpretation-relation',
        description: 'Interpret the quotient model without an additional quantity-equation task.',
        dependencies: [{scope: 'generator', label: Area.Equation}],
        predicate: labels => !labels.has('generator', Area.Equation)
    }]
};

export const FractionsDivisionInterpretationViewSchema = {} as const;
export type FractionsDivisionInterpretationViewConfig = ConfigFromSchema<typeof FractionsDivisionInterpretationViewSchema>;
