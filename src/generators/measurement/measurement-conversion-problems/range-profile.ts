import {Area, Scope} from 'edugraph-ts';
import {operandWidthLabels} from '../../operand-width-labels.ts';
import {measurementConversionUnitPairSchema} from '../conversion-schema.ts';
import {measurementConversionPairSeeds} from '../helpers.ts';
import {conversionStoryRangeProfiles, conversionStoryTuples, type StoryTuple} from './numeric-domain.ts';

const dividends = [Scope.SingleDigitDividend, Scope.TwoDigitDividend, Scope.ThreeDigitDividend, Scope.FourDigitDividend];

/** The converted amount is the first input of a second, separately requested equation. */
function equationLabels({largerHundredths, sourceSide, additionalTargetHundredths}: StoryTuple, factor: number) {
    const divide = sourceSide === 'smaller';
    const source = (divide ? largerHundredths * factor : largerHundredths) / 100;
    const converted = (divide ? largerHundredths : largerHundredths * factor) / 100;
    const equations = [[source, factor], [converted, additionalTargetHundredths / 100]];
    const widths = operandWidthLabels(...equations.filter(pair => pair.every(Number.isInteger)));
    return divide ? [Area.Division, Scope.IntegerDivisor,
        factor === 1000 ? Scope.MultipleDigitDivisor : factor === 100 ? Scope.ThreeDigitDivisor : Scope.TwoDigitDivisor,
        ...Number.isInteger(source) ? [Scope.IntegerDividend, dividends[String(source).length - 1]!] : [Scope.DecimalDividend],
        ...widths] : [Area.Multiplication, ...widths];
}

export const storyNumericProfiles = measurementConversionUnitPairSchema[2].flatMap(pairLabels => {
    const unitPair = measurementConversionUnitPairSchema[1]([...pairLabels])!;
    const {factor} = measurementConversionPairSeeds[unitPair];
    return (['integer', 'decimal'] as const).flatMap(numberKind =>
        conversionStoryRangeProfiles.flatMap(({labels, range}) => {
            const tuples = conversionStoryTuples(unitPair, numberKind, range);
            // Old cells were uniform by largest input width for integer stories, by range for decimals.
            const totals = new Map<number, number>();
            const groups = new Map<string, {claims: string[]; band: number; indices: number[]}>();
            tuples.forEach((tuple, index) => {
                const band = numberKind === 'decimal' ? 0 : String(tuple.sourceSide === 'larger'
                    ? factor : tuple.largerHundredths * factor / 100).length;
                totals.set(band, (totals.get(band) ?? 0) + 1);
                const claims = equationLabels(tuple, factor);
                const key = claims.join('|');
                const group = groups.get(key) ?? {claims, band, indices: []};
                group.indices.push(index);
                groups.set(key, group);
            });
            return [...groups.values()].map(({claims, indices, band}) => ({
                labels: [...pairLabels, numberKind === 'integer' ? Scope.IntegerNumbers : Scope.DecimalNumbers,
                    ...labels, ...claims],
                value: {unitPair, numberKind, range, indices},
                weight: indices.length / totals.get(band)!
            }));
        }));
});
