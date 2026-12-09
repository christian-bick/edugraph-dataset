import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {AffineSolutionSetRelationsGeneratorSchema} from './spec.ts';

it('selects parameter-sensitive equations or ordered inequalities without changing rational-equation routes', () => {
    const resolve = AffineSolutionSetRelationsGeneratorSchema.profile[1];
    expect(resolve([Area.EquationSolving, Area.Coefficient, Area.Parameter])).toBe('parameterized');
    expect(resolve([Area.InequalitySolving])).toBe('inequality');
    expect(resolve([Area.EquationSolving])).toBeUndefined();
});
