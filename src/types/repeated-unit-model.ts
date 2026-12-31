export type RepeatedUnitModelProblem = Readonly<{
    kind: 'repeated-unit-model';
    dimension: 'length' | 'area' | 'volume';
    columns: number;
    rows: number;
    layers: number;
    unitSize: number;
    count: number;
    measure: number;
}>;
