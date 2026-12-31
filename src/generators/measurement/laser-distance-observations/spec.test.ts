import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {spec} from './spec.ts';

it('owns the exact metre-scale mathematical reading and its numeric interpretation', () => {
    expect(spec.generalLabels).toEqual(expect.arrayContaining([
        Area.MeasuringLength, Scope.MeterScale, Scope.DecimalNumbers, Scope.Base10,
        Scope.NumbersSmaller10, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero
    ]));
    expect(spec.generalLabels).not.toContain(Scope.ObservedMeasurement);
    expect(spec.generalLabels).not.toContain(Scope.LaserRuler);
    expect(spec.generalLabels).not.toContain(Ability.ProcedureExecution);
});
