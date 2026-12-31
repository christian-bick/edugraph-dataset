import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {MeasurementSetupsGenerator} from './generator.ts';

const generator = new MeasurementSetupsGenerator();

it.each([
    [[Area.MeasuringLength, Scope.PhysicalRuler, Scope.CentimeterScale, Scope.NumbersWithZero, Scope.NumbersSmaller20], 'ruler'],
    [[Area.MeasuringLength, Scope.Tapemeter, Scope.CentimeterScale, Scope.NumbersWithZero, Scope.NumbersSmaller100], 'tape'],
    [[Area.MeasuringTime, Scope.DigitalClock, Scope.MinuteIntervals, Scope.NumbersWithoutZero, Scope.NumbersLarger5, Scope.NumbersSmaller100], 'digital-clock'],
    [[Area.MeasuringWeight, Scope.DigitalScale, Scope.GramScale, Scope.NumbersWithZero, Scope.NumbersSmaller1000], 'digital-scale'],
    [[Area.MeasuringVolume, Scope.LiquidVolumes, Scope.LiterScale, Scope.MeasurementTool, Scope.NumbersWithZero, Scope.NumbersSmaller10], 'measuring-jug']
] as const)('resolves an exact mathematical setup for %s', (scopes, instrument) => {
    const draw = generateWithLabels(generator, [...scopes]);
    expect(draw?.data.instrument).toBe(instrument);
    expect(draw?.labels).toEqual(scopes);
});
