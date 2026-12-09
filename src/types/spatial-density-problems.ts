import type {RatioRational} from './problems.ts';

export type SpatialDensityProblem = Readonly<{
    profile: 'imperial-area' | 'metric-area' | 'imperial-volume' | 'metric-volume';
    measuredExtent: number;
    measuredAmount: number;
    density: RatioRational;
    requestedExtent: number;
    expectedAmount: number;
}>;
