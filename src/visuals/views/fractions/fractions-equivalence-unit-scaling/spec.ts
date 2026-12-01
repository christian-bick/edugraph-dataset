import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'fractions-equivalence-unit-scaling',
    generalLabels: [Ability.Interpretation, Scope.ArabicNumerals, Scope.Base10, Scope.NumbersWithoutZero],
    compatibility: [
        requireTargetLabels('fraction-unit-scaling-request', [Area.ProportionalScaling]),
        {
            id: 'equivalence-unit-scaling-multiplication',
            dependencies: [{scope: 'generator', label: Area.Multiplication}],
            predicate: labels => labels.has('generator', Area.Multiplication)
        }
    ]
};

export const FractionsEquivalenceUnitScalingViewSchema = {} as const;
export type FractionsEquivalenceUnitScalingViewConfig = ConfigFromSchema<
    typeof FractionsEquivalenceUnitScalingViewSchema
>;
