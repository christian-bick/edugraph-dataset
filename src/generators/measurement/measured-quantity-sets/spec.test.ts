import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {MeasuredQuantitySetsGenerator} from './generator.ts';

const generator = new MeasuredQuantitySetsGenerator();
const units = [
    [[Scope.Euro, Scope.MajorDenomination], 'euro'],
    [[Scope.MeterScale], 'metre'],
    [[Scope.MinuteIntervals], 'minute'],
    [[Scope.KilogramScale], 'kilogram'],
    [[Scope.SquareMeterScale], 'square-metre'],
    [[Scope.CubicMeterScale], 'cubic-metre']
] as const;

it.each(units)('resolves every exact mathematical family for %s', (scopes, unit) => {
    const modes = [
        [Area.NumericInequality, Scope.Greater],
        [Area.NumericInequality, Scope.Less],
        [Area.NumericEquality, Scope.Equal],
        [Area.NumericOrder]
    ];
    for (const mode of modes) {
        const labels = [...scopes, ...mode];
        const draw = generateWithLabels(generator, labels);
        expect(draw?.data.unit).toBe(unit);
        expect(draw?.labels).toEqual(expect.arrayContaining(labels));
        expect(draw?.labels).toHaveLength(labels.length);
    }
});
