import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {EverydayFunctionRecordsGenerator} from './generator.ts';
import {spec} from './spec.ts';

it('supplies a common function record with fixed input and output roles, independent of presentation', () => {
    expect(spec.generalLabels).toEqual(expect.arrayContaining([
        Area.NumericFunction, Area.IndependentVariable, Area.DependentVariable, Area.OrderedCoordinatePair,
        Scope.IntegerNumbers, Scope.NumbersSmaller20
    ]));
    const data = generateWithLabels(new EverydayFunctionRecordsGenerator(), [Area.NumericFunction])?.data;
    expect(data?.records).toHaveLength(5);
});
