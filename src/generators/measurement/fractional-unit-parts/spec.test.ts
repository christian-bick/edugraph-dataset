import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {extractConfig} from '../../../lib/utils.ts';
import {FractionalUnitPartsGeneratorSchema, spec} from './spec.ts';

it('resolves the full liquid-volume bundle and distinguishes three quarters from one quarter', () => {
    const unit = [Scope.VolumeMeasurement, Scope.LiquidVolumes, Scope.LiterScale];
    const result = extractConfig(FractionalUnitPartsGeneratorSchema, [...unit, Scope.NonUnitFractions, Scope.QuarterFractions]);
    expect(result.config).toEqual({unit: 'litre', fraction: {numerator: 3, denominator: 4}});
    expect(result.resolvedLabels).toEqual(expect.arrayContaining(unit));
    expect(result.resolvedLabels).not.toContain(Scope.UnitFractions);
    expect(spec.generalLabels).toEqual(expect.arrayContaining([
        Scope.EqualShares, Scope.NumbersSmaller5, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero
    ]));
});
