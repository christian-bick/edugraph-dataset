export type DisplayChoiceProblem = Readonly<{
    kind: 'display-choice'; topic: string; labelHeading: string; valueHeading: string;
    rows: readonly Readonly<{label: string; value: number}>[];
    goal: string; chart: 'Bar chart' | 'Pie chart' | 'Line graph' | 'Histogram' | 'Box plot';
    evidence: string; alternative: string;
}>;

export type ReportedRiskGraphicProblem = Readonly<{
    kind: 'reported-risk-graphic'; source: string; group: string; event: string;
    horizon: string; count: number; total: 100;
}>;
