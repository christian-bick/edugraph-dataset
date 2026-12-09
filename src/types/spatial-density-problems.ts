export type SpatialDensityProblem = Readonly<{
    profile: 'imperial-area' | 'metric-area' | 'imperial-volume' | 'metric-volume';
    measuredExtent: number;
    measuredAmount: number;
    requestedExtent: number;
    expectedAmount: number;
}>;
