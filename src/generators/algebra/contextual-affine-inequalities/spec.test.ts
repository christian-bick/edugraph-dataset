import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {spec} from './spec.ts';

it('claims the contextual inequality and single unknown', () => {
    expect(spec.generalLabels).toEqual([Area.AlgebraicModeling, Area.Inequality, Area.InequalitySolving, Scope.SingleVariable]);
});
