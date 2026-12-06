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

export const compositePrismSurfaceEvidence: ViewCompatibilityRule = {
    id: 'preserve-selected-exterior-faces',
    dependencies: [
        ...[Area.Triangle, Area.Trapezoid, Area.Prism, Area.Cube].map(label => ({scope: 'target' as const, label})),
        ...[Area.Triangle, Area.Trapezoid, Area.Prism, Area.Cube, Area.SurfaceAreaCalculation].map(label => ({scope: 'generator' as const, label}))
    ],
    predicate: labels => labels.has('generator', Area.SurfaceAreaCalculation)
        && (labels.exact('target', Area.Cube) ? labels.exact('generator', Area.Cube)
            : labels.exact('target', Area.Prism) && labels.exact('generator', Area.Prism)
                && labels.exact('target', Area.Triangle) === labels.exact('generator', Area.Triangle)
                && labels.exact('target', Area.Trapezoid) === labels.exact('generator', Area.Trapezoid))
};
