import {Area} from 'edugraph-ts';
import type {ViewCompatibilityRule} from '../../../types/compatibility.ts';

const curvedSolids = [Area.Cone, Area.Cylinder, Area.Sphere] as const;

/** A curved-solid formula depends on the specific solid and its corresponding dimensions. */
export const curvedSolidFormulaEvidence: ViewCompatibilityRule = {
    id: 'preserve-requested-curved-solid-volume-evidence',
    dependencies: curvedSolids.flatMap(label => [
        {scope: 'generator' as const, label}, {scope: 'target' as const, label}
    ]),
    predicate: context => curvedSolids.every(solid => !context.exact('generator', solid) || context.has('target', solid))
};
