import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorCompatibilityRule} from '../../../types/compatibility.ts';
import {euroDenominationPair} from '../../../types/euro-denomination.ts';
import {type NumericConversionPair, poweredConversionPairs} from '../../../types/numeric-conversion-pairs.ts';
import {measurementConversionUnitPairSchema} from '../conversion-schema.ts';
import {measurementConversionPairSeeds} from '../helpers.ts';

export const numericConversionPairs = {
    ...measurementConversionPairSeeds,
    ...poweredConversionPairs,
    [euroDenominationPair.id]: euroDenominationPair
} as const satisfies Record<string, NumericConversionPair>;

const extensionMappings = [
    [[Area.UnitMagnitudeScaling, Area.UnitDimensionality, Scope.SquareMeterScale, Scope.SquareCentimeterScale], 'square-meter-square-centimeter'],
    [[Area.UnitMagnitudeScaling, Area.UnitDimensionality, Scope.CubicMeterScale, Scope.CubicCentimeterScale], 'cubic-meter-cubic-centimeter'],
    [[Area.UnitMagnitudeScaling, Scope.Euro, Scope.MajorDenomination, Scope.HundredthDenomination], 'euro-cent']
] as const;
const extensionChoices = extensionMappings.map(([labels]) => labels);
const extendedLabels = [...new Set(extensionChoices.flat())];
const [legacyLabels, resolveLegacyPair, legacyChoices] = measurementConversionUnitPairSchema;
const resolvePair = selectExactLabelSetMap([
    ...legacyChoices.map(labels => [labels, resolveLegacyPair([...labels])!] as const),
    ...extensionMappings
] as const);

/** Unqualified conversions still use the seven legacy unit pairs. */
export const numericConversionUnitPairSchema = [
    [...new Set([...legacyLabels, ...extendedLabels])],
    resolvePair,
    legacyChoices
] as const;

export const explicitNumericPairExtension: GeneratorCompatibilityRule = {
    id: 'named-powered-unit-or-currency-conversion',
    dependencies: extendedLabels.flatMap(label => [{scope: 'generator' as const, label}, {scope: 'target' as const, label}]),
    predicate: labels => extensionChoices.every(choice =>
        !choice.every(label => labels.exact('generator', label))
        || choice.every(label => labels.exact('target', label)))
};
