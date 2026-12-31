import {Area, Scope} from 'edugraph-ts';
import {canonicalRangeProfiles, resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import {exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {derivedWidths} from '../derived-operand-widths.ts';
import {knownFactDomain, knownFactStrategy} from './domain.ts';

export const resolveOperation = selectExactLabelMap([
    [Area.MultiplicationKnownFactDerivation, 'multiplication'],
    [Area.DivisionKnownFactDerivation, 'division']
] as const);

export const strategyContext = [Area.MultiplicationKnownFactDerivation, Area.DivisionKnownFactDerivation,
    Area.CommutativeLaw, Area.AssociativeLaw, Area.PlaceValue, Scope.TwoOperands, Scope.ThreeOperands];
const strategyFromLabels = (labels: string[]) => {
    const operation = resolveOperation(labels);
    if (!operation) return undefined;
    const arity = labels.includes(Scope.ThreeOperands) ? 3 : labels.includes(Scope.TwoOperands) ? 2 : undefined;
    return arity ? knownFactStrategy(operation, arity, labels.includes(Area.CommutativeLaw),
        labels.includes(Area.AssociativeLaw), labels.includes(Area.PlaceValue)) : undefined;
};
const strategies = ['commutative', 'associative', 'inverse-division', 'place-value-scaling'] as const;
const rangeProfiles = canonicalRangeProfiles.filter(({range}) => range.max <= 1000 && [0, 5].includes(range.min)
    && range.min < range.max && strategies.some(strategy => knownFactDomain(strategy, range).length > 0));
export const rangeChoices = rangeProfiles.map(({labels}) => labels);
export const rangeLabels = [...new Set(rangeChoices.flat())];
export const widths = derivedWidths(2, [[1, 1], [2, 1]], [...strategyContext, ...rangeLabels], (labels, width, divisor) => {
    const strategy = strategyFromLabels(labels);
    const range = resolveCanonicalRangeFromLabels(labels);
    return !!strategy && !!range && (strategy === 'inverse-division') === !!divisor
        && knownFactDomain(strategy, range, width).length > 0;
});

const permitsRange = (labels: string[], range: Parameters<typeof knownFactDomain>[1]): boolean => {
    // Standalone fallback validation has no strategy provider; resolved draws always do.
    if (!strategyContext.some(label => labels.includes(label))) return true;
    const strategy = strategyFromLabels(labels);
    return strategy !== undefined && knownFactDomain(strategy, range).length > 0
        && widths.field[2].some(choice => widths.supported.every(label => !labels.includes(label) || choice.includes(label))
            && widths.select([...labels, ...choice]) !== undefined);
};
export const resolveRange = withLabelChoices(exactResolver((labels: string[]) => {
    const range = resolveCanonicalRangeFromLabels(labels);
    return range && permitsRange(labels, range) ? range : undefined;
}), {kind: 'alternatives', alternatives: rangeChoices, relation: 'capability',
    contextLabels: [...strategyContext, ...widths.supported], resolvedContext: true});
