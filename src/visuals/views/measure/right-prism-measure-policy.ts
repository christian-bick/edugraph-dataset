import {Area} from 'edugraph-ts';
import type {ViewCompatibilityRule} from '../../../types/compatibility.ts';

export const rightPrismVolumeEvidence: ViewCompatibilityRule = {
    id: 'preserve-right-prism-volume-evidence',
    dependencies: [
        {scope: 'target', label: Area.Equation},
        {scope: 'generator', label: Area.Prism},
        {scope: 'generator', label: Area.Triangle},
        {scope: 'generator', label: Area.Trapezoid}
    ],
    predicate: labels => labels.has('target', Area.Equation)
        || (labels.exact('generator', Area.Prism)
            && (labels.exact('generator', Area.Triangle) || labels.exact('generator', Area.Trapezoid)))
};

export const nonrectangularPrismSurfaceEvidence: ViewCompatibilityRule = {
    id: 'preserve-trapezoid-exterior-faces',
    dependencies: [
        {scope: 'generator', label: Area.SurfaceAreaCalculation},
        {scope: 'generator', label: Area.Prism},
        {scope: 'generator', label: Area.Trapezoid}
    ],
    predicate: labels => labels.has('generator', Area.SurfaceAreaCalculation)
        && labels.exact('generator', Area.Prism) && labels.exact('generator', Area.Trapezoid)
};
