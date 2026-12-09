import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {spec} from './spec.ts';

it('represents a total plane-to-plane point map', () => {
    expect(spec.generalLabels).toEqual([
        Area.GeometricTransformations, Area.FunctionCorrespondence, Area.FunctionDomain, Area.FunctionCodomain,
        Scope.TwoDimensional
    ]);
});
