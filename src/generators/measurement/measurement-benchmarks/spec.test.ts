import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {MeasurementBenchmarksGenerator} from './generator.ts';
import {MeasurementBenchmarksGeneratorSchema, spec} from './spec.ts';

it('selects the exact target domain and the shared visible band for its views', () => {
    expect(findSchemaFallbackContractIssues(MeasurementBenchmarksGeneratorSchema)).toEqual([]);
    expect(spec.generalLabels).toContain(Scope.DecimalNumbers);
    const cases = [
        [[Area.MeasuringTime, Scope.MinuteIntervals], Scope.NumbersSmaller100, 'min'],
        [[Area.MeasuringWeight, Scope.KilogramScale], Scope.NumbersSmaller20, 'kg'],
        [[Area.MeasuringLength, Scope.MeterScale], Scope.NumbersSmaller20, 'm'],
        [[Area.MeasuringVolume, Scope.LiquidVolumes, Scope.LiterScale], Scope.NumbersSmaller20, 'L']
    ] as const;
    for (const [requested, upper, unit] of cases) {
        const draw = generateWithLabels(new MeasurementBenchmarksGenerator(), [...requested]);
        expect(draw?.data.unit).toBe(unit);
        expect(draw?.labels).toContain(upper);
    }
});
