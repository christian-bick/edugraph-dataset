import {expect, it} from 'vitest';
import type {CylinderSurfaceProblem} from '../curved-solid-surface-problems.ts';
import {isCylinderSurfaceProblem} from './curved-solid-surface.ts';

const data: CylinderSurfaceProblem = {
    kind: 'curved-solid-surface-relations', solid: 'cylinder', unit: 'cm', radius: 4, height: 9,
    circumferencePiCoefficient: 8, diskAreaPiCoefficient: 16, lateralAreaPiCoefficient: 72,
    surfaceAreaPiCoefficient: 104
};

it('validates circumference, swept area and both congruent disks', () => {
    expect(isCylinderSurfaceProblem(data)).toBe(true);
    for (const changed of [{radius: 0}, {height: 2.5}, {circumferencePiCoefficient: 4}, {diskAreaPiCoefficient: 32},
        {lateralAreaPiCoefficient: 36}, {surfaceAreaPiCoefficient: 88}, {solid: 'cone'}, {unit: 'm'}]) {
        expect(isCylinderSurfaceProblem({...data, ...changed})).toBe(false);
    }
});
