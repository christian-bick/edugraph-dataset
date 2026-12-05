import {Ability, Area, Scope} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'fractions-division-interpretation',
    generalLabels: [Ability.Interpretation, Scope.ArabicNumerals, Scope.Base10],
    compatibility: [{
        id: 'fraction-division-interpretation-relation',
        description: 'Interpret the quotient model without an additional equation or inverse check.',
        dependencies: [Area.Equation, Area.Multiplication].map(label => ({scope: 'generator' as const, label})),
        predicate: labels => !labels.has('generator', Area.Equation) && !labels.has('generator', Area.Multiplication)
    }]
};

export const FractionsDivisionInterpretationViewSchema = {} as const;
export type FractionsDivisionInterpretationViewConfig = ConfigFromSchema<typeof FractionsDivisionInterpretationViewSchema>;
