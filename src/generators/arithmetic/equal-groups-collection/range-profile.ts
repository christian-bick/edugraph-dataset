import {Area, Scope} from 'edugraph-ts';
import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import {exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {equalGroupCollectionsWithin} from './collections.ts';

const operations = [Area.Multiplication, Area.PartitiveDivision, Area.QuotativeDivision];
export const equalGroupsRangeProfiles = canonicalRangeProfiles.filter(({range}) =>
    range.max <= 100 && equalGroupCollectionsWithin(range).length > 0);

// Both factors are single digits. Only division uses the total as an operand.
// The band ending at ten contains both 6..9 and 10, so split it before drawing.
export const equalGroupsProfiles = equalGroupsRangeProfiles.flatMap(({labels, range}) =>
    ([0, 1, 2] as const).flatMap(dividendDigits => {
        const profile = {...range, dividendDigits};
        if (!equalGroupCollectionsWithin(profile).length) return [];
        return [{range: profile, labels: [...labels,
            dividendDigits === 2 ? Scope.TwoDigitLargestOperand : Scope.SingleDigitLargestOperand,
            ...(dividendDigits ? [Scope.IntegerDividend, Scope.IntegerDivisor, Scope.SingleDigitDivisor,
                dividendDigits === 1 ? Scope.SingleDigitDividend : Scope.TwoDigitDividend] : [])]}];
    }));
export const equalGroupsRangeChoices = equalGroupsProfiles.map(({labels}) => labels);
export const equalGroupsRangeLabels = [...new Set(equalGroupsRangeChoices.flat())];

export function selectedCollectionRange(selected: (label: string) => boolean) {
    const operation = operations.find(selected);
    const claims = equalGroupsRangeLabels.filter(selected);
    return equalGroupsProfiles.find(({labels, range}) => labels.length === claims.length && labels.every(selected)
        && (!operation || (operation === Area.Multiplication) === (range.dividendDigits === 0)))?.range;
}

export const resolveEqualGroupsRange = withLabelChoices(exactResolver((labels: string[]) =>
    selectedCollectionRange(label => labels.includes(label))), {kind: 'alternatives', relation: 'capability',
    alternatives: equalGroupsRangeChoices, contextLabels: operations, resolvedContext: true});
