import {Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {FractionalUnitPartsGenerator} from './generator.ts';
import {spec} from './spec.ts';

const generator = new FractionalUnitPartsGenerator();
const fractions = [
    [[Scope.UnitFractions, Scope.HalfFractions], 1, 2],
    [[Scope.UnitFractions, Scope.QuarterFractions], 1, 4],
    [[Scope.NonUnitFractions, Scope.QuarterFractions], 3, 4]
] as const;

describe('fractional unit parts', () => {
    it.each([
        [[Scope.MeterScale], 'metre'], [[Scope.HourIntervals], 'hour'],
        [[Scope.VolumeMeasurement, Scope.LiquidVolumes, Scope.LiterScale], 'litre']
    ] as const)('builds all exact fractional measures for %s', (unitLabels, unit) => {
        for (const [fractionLabels, numerator, denominator] of fractions) {
            const labels = [...unitLabels, ...fractionLabels];
            const draw = generateWithLabels(generator, labels)!;
            const {data} = draw;
            expect(data).toMatchObject({kind: 'fractional-unit-parts', unit, fraction: {numerator, denominator}});
            expect([...spec.generalLabels, ...draw.labels]).toEqual(expect.arrayContaining([Scope.EqualShares, ...labels]));
            expect(generator.generate({unit, fraction: {...data.fraction}}).data).toEqual(data);
        }
    });

    it('rejects invalid units and fractions', () => {
        for (const config of [undefined, {}, {unit: 'week', fraction: {numerator: 1, denominator: 2}},
            {unit: 'hour', fraction: {numerator: 1, denominator: 3}}, {unit: 'metre', fraction: {numerator: 3, denominator: 2}},
            {unit: 'litre', fraction: {numerator: 2, denominator: 4}}]) {
            expect(() => generator.generate(config as never)).toThrow();
        }
    });
});
