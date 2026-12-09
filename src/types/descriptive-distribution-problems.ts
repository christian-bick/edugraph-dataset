export type DistributionSummaryGroup = Readonly<{
    values: readonly number[];
    mean: number;
    standardDeviation: number;
    median: number;
    iqr: number;
}>;

export type ComparativeDistributionProblem = Readonly<{
    strategy: 'mean-sd' | 'median-iqr';
    shape: 'roughly symmetric' | 'right-skewed';
    context: 'seedling' | 'race';
    groups: readonly [DistributionSummaryGroup, DistributionSummaryGroup];
    extreme: Readonly<{group: 0 | 1; value: number; retained: DistributionSummaryGroup}> | null;
}>;

export type FittedNormalDistributionProblem = Readonly<{
    profile: 'fit' | 'assess' | 'area';
    population: string;
    quantity: string;
    unit: string;
    summary: DistributionSummaryGroup;
    shape: 'bell-shaped' | 'right-skewed' | 'two-peaked';
    interval: Readonly<{kind: 'below' | 'above' | 'between'; lowerZ: number; upperZ: number}>;
}>;
