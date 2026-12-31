import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {DecimalMethodComparisonGeneratorSchema, spec} from './spec.ts';

it('resolves all four requested standard algorithms at their canonical magnitude bounds', () => {
    const [supported, resolve, choices] = DecimalMethodComparisonGeneratorSchema.operation;
    expect(choices.map(labels => resolve([...labels]))).toEqual(['addition', 'subtraction', 'multiplication', 'division']);
    expect(new Set(choices.flat())).toEqual(new Set(supported));
    expect(choices).toContainEqual([Area.MultiplicationStandardAlgorithm, Scope.NumbersSmaller10000]);
    expect(choices).toContainEqual([Area.DivisionStandardAlgorithm, Scope.DecimalDividend, Scope.DecimalDivisor, Scope.NumbersSmaller100]);
    expect(spec.generalLabels).toEqual(expect.arrayContaining([Scope.Base10, Scope.DecimalNumbers, Scope.TwoOperands]));
});
