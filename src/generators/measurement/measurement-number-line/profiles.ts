import {Area, Scope} from 'edugraph-ts';
import {requiredNumberLabels, type RequiredNumberQuantity} from '../../../lib/fraction-claims.ts';
import {buildMeasurementLine, measurementLineCaseCount, measurementLineFrameAt, measurementLineRangeProfiles} from './numeric-domain.ts';

const units = {
    length: [Scope.MeterScale], time: [Scope.HourIntervals], 'liquid-volume': [Scope.VolumeMeasurement, Scope.LiquidVolumes, Scope.LiterScale],
    weight: [Scope.KilogramScale], money: [Scope.Dollar]
} as const;
const forms = {fraction: [Area.NumerationWithFractions, Scope.ProperFractions], decimal: [Area.NumerationWithDecimals, Scope.DecimalNumbers]};

export const measurementLineProfiles = (Object.keys(units) as (keyof typeof units)[]).flatMap(measurementKind =>
    (['fraction', 'decimal'] as const).flatMap(numberKind => measurementLineRangeProfiles.flatMap(({range, labels: rangeLabels}) => {
        const count = measurementLineCaseCount(numberKind, range);
        const groups = new Map<string, {labels: string[]; tickets: number[]}>();
        for (let ticket = 0; ticket < count; ticket++) {
            const frame = measurementLineFrameAt(numberKind, range, ticket);
            const {tickValues} = buildMeasurementLine(measurementKind, numberKind, frame);
            // The learner plots the requested measurement from two endpoints and the supplied interval.
            // Hidden interior tick values are not shown; the count in the explanation is an integer.
            const quantities: RequiredNumberQuantity[] = [0, 1, frame.tickCount, frame.targetIndex].map(i => {
                const {numerator, denominator} = tickValues[i]!;
                if (numberKind === 'decimal') return {form: 'decimal', scaledInteger: numerator, decimalPlaces: measurementKind === 'money' ? 2 : 1};
                return denominator === 1 ? {form: 'integer', value: numerator} : {form: 'fraction', numerator, denominator};
            });
            quantities.push({form: 'integer', value: frame.targetIndex});
            const labels = [...new Set([...units[measurementKind], ...forms[numberKind], ...rangeLabels,
                ...requiredNumberLabels(quantities)])].sort();
            const key = labels.join('|');
            const group = groups.get(key) ?? {labels, tickets: []};
            group.tickets.push(ticket);
            groups.set(key, group);
        }
        return [...groups.values()].map(({labels, tickets}) => ({labels, mass: tickets.length / count,
            value: {measurementKind, numberKind, range, tickets}}));
    })));
