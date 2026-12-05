import {Area, Scope} from 'edugraph-ts';
import type {LabelChoiceRestriction} from '../../types/schema.ts';
import {createCanonicalNumericRange} from '../../lib/canonical-numeric-range.ts';
import {requiredNumberLabels} from '../../lib/fraction-claims.ts';
import {fractionScaleDomain, fractionScaleProfiles, fractionScaleQuantities, fractionScaleUpperBounds,
    type FractionScaleContract, type FractionScaleFrame} from './fraction-scale-domain.ts';
import {partitionNumberDomain} from './weighted-number-partitions.ts';

const shapeLabels = {
    greater: [Area.NumericInequality, Scope.Greater, Scope.ImproperFractions],
    less: [Area.NumericInequality, Scope.Less, Scope.ProperFractions],
    equal: [Area.NumericEquality, Scope.Equal, Scope.ImproperFractions]
};

/** Both tasks compare a written factor with one and explain it using the equal-part quantity.
 * The exact product is never requested. The factor and equal-part witness are not co-operands. */
export function scaleNumberLabels(frame: FractionScaleFrame, contract: FractionScaleContract) {
    return requiredNumberLabels(fractionScaleQuantities(frame, contract).map(({numerator, denominator}) =>
        denominator === 1 ? {form: 'integer', value: numerator} : {form: 'fraction', numerator, denominator}));
}

function choices(contract: FractionScaleContract) {
    return fractionScaleProfiles.flatMap(shape => {
        const ranges = fractionScaleUpperBounds(shape);
        return ranges.flatMap(upper => partitionNumberDomain(shape, upper,
            fractionScaleDomain(contract, shape, createCanonicalNumericRange(upper)),
            row => scaleNumberLabels(row, contract), shapeLabels[shape], ranges.length));
    });
}

export const scaleNumberProfiles = {analogy: choices('analogy'), comparison: choices('comparison')};

export function scaleNumberRestrictions(contract: FractionScaleContract): LabelChoiceRestriction[] {
    const profiles = scaleNumberProfiles[contract];
    // A requested factor magnitude refers to a/b, independent of the measured equal part q/b.
    return [
        {whenAll: [Scope.ProperFractions], whenNone: [Scope.ImproperFractions],
            alternatives: profiles.filter(({value}) => value.shape === 'less').map(({labels}) => labels)},
        {whenAll: [Scope.ImproperFractions], whenNone: [Scope.ProperFractions],
            alternatives: profiles.filter(({value}) => value.shape !== 'less').map(({labels}) => labels)}
    ];
}
