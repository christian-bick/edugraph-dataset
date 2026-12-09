import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {ContextualFunctionGraphsGeneratorSchema} from './spec.ts';

it('selects every approved feature separately', () => {
    const resolve = ContextualFunctionGraphsGeneratorSchema.feature[1];
    expect(resolve([Area.FunctionZeros])).toBe('zero');
    expect(resolve([Area.FunctionValueAtZero])).toBe('initial');
    expect(resolve([Area.FunctionMonotonicity])).toBe('monotonicity');
    expect(resolve([Area.FunctionSign])).toBe('sign');
    expect(resolve([Area.FunctionExtrema])).toBe('extremum');
    expect(resolve([Area.FunctionSymmetry])).toBe('symmetry');
    expect(resolve([Area.FunctionEndBehavior])).toBe('end');
    expect(resolve([Area.FunctionPeriodicity])).toBe('period');
});
