import {Area, Scope} from 'edugraph-ts';
import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import {buildCurrencyCoinProblem, pendingCurrencyRanges, pendingCurrencyTicketsForRange, simpleCurrencyRows,
    type CurrencyProfile} from './numeric-domain.ts';

const coins = [
    [Scope.QuarterDenomination, 25], [Scope.TenthDenomination, 10],
    [Scope.TwentiethDenomination, 5], [Scope.HundredthDenomination, 1]
] as const;
export const coinDenominations = coins.map(([label]) => label);
const bills = [Scope.Banknotes, Scope.MajorDenomination];
const representations = [
    {labels: bills, useBanknotes: true, coinCents: null},
    ...coins.flatMap(([label, coinCents]) => [false, true].map(useBanknotes => ({
        labels: [Scope.Coins, label, ...(useBanknotes ? bills : [])], useBanknotes, coinCents
    })))
];

/** Order by monetary value, then count the digits in the units of the printed equation. */
function widths(cents: readonly number[]) {
    const single = (value: number) => (value < 100 ? value : value / 100) < 10;
    return [
        single(Math.min(...cents)) ? Scope.SingleDigitSmallestOperand : Scope.TwoDigitSmallestOperand,
        single(Math.max(...cents)) ? Scope.SingleDigitLargestOperand : Scope.TwoDigitLargestOperand
    ];
}

function profilesFor(value: CurrencyProfile, labels: string[]) {
    const {operation, useBanknotes, coinCents, range} = value;
    const rows = simpleCurrencyRows(value);
    if (rows === undefined && !pendingCurrencyRanges(operation, useBanknotes, coinCents!)
        .some(band => band.min === range.min && band.max === range.max)) return [];
    if (useBanknotes && coinCents !== null) return [{labels, value, weight: 1}];

    const amounts = rows ? rows.map(row => [row.first, row.second].map(count => count * (coinCents ?? 100)))
        : pendingCurrencyTicketsForRange(operation, false, coinCents!, range).map(ticket =>
            buildCurrencyCoinProblem(operation, false, coinCents!, ticket).amounts.map(amount => amount.totalCents));
    const groups = new Map<string, {claims: string[]; indices: number[]}>();
    amounts.forEach((pair, index) => {
        const claims = widths(pair);
        const key = claims.join('|');
        const group = groups.get(key) ?? {claims, indices: []};
        group.indices.push(index);
        groups.set(key, group);
    });
    return [...groups.values()].map(({claims, indices}) => ({
        labels: [...labels, Scope.IntegerNumbers, ...claims],
        value: groups.size > 1 ? {...value, indices} : value,
        weight: indices.length / amounts.length
    }));
}

export const currencyProfiles = representations.flatMap(({labels, useBanknotes, coinCents}) =>
    (['addition', 'subtraction'] as const).flatMap(operation => canonicalRangeProfiles
        .filter(({range}) => range.max <= 100)
        .flatMap(({range, labels: bounds}) => profilesFor({operation, useBanknotes, coinCents, range},
            [...labels, operation === 'addition' ? Area.Addition : Area.Subtraction, ...bounds]))));
