import {rationalDivisor} from './problem-guards/signed-rational.ts';

export const twoStageContexts = {
    inspections: {subject: 'items', source: 'Pick one item uniformly from a finished batch. Record its workshop, then its inspection outcome.',
        stages: [{name: 'Workshop', values: ['Workshop A', 'Workshop B', 'Workshop C']},
            {name: 'Inspection outcome', values: ['Passed', 'Needs recheck']}]},
    libraries: {subject: 'loan records', source: 'Pick one loan record uniformly from a library system. Record the branch, then whether the loan was returned on time.',
        stages: [{name: 'Library branch', values: ['North', 'Central', 'West']},
            {name: 'Return status', values: ['On time', 'Late']}]},
    seedlings: {subject: 'seeds', source: 'Pick one seed uniformly from a germination study. Record its seed lot, then whether the seed sprouted.',
        stages: [{name: 'Seed lot', values: ['Lot A', 'Lot B', 'Lot C']},
            {name: 'Germination', values: ['Sprouted', 'Not sprouted']}]}
} as const;

export type FirstOutcome = 0 | 1 | 2;
export type SecondOutcome = 0 | 1;
export type ChanceStage = 0 | 1;
export type StagePath = readonly [first: FirstOutcome, second: SecondOutcome];
export type StageFilter = Readonly<{stage: ChanceStage; outcome: number}>;
export type JointCountMatrix = readonly [
    readonly [number, number], readonly [number, number], readonly [number, number]
];
export type TwoStageQuery =
    | Readonly<{kind: 'joint'; paths: readonly [StagePath, StagePath]}>
    | Readonly<{kind: 'conditioning'; path: StagePath; given: ChanceStage}>
    | Readonly<{kind: 'reverse'; path: StagePath}>;

export type TwoStageExperimentProblem = Readonly<{
    kind: 'two-stage-experiments';
    context: keyof typeof twoStageContexts;
    counts: JointCountMatrix;
    query: TwoStageQuery;
}>;

export const modelPaths: readonly StagePath[] = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]];
export const jointCount = (counts: JointCountMatrix, [row, column]: StagePath): number => counts[row][column];

export function countPaths(counts: JointCountMatrix, paths: readonly StagePath[]): number {
    return paths.reduce((sum, path) => sum + jointCount(counts, path), 0);
}

export function restrictPaths(filter: StageFilter): StagePath[] {
    return modelPaths.filter(path => path[filter.stage] === filter.outcome);
}

export function pathProbabilityRecords(counts: JointCountMatrix, first: ChanceStage, path: StagePath) {
    const total = countPaths(counts, modelPaths);
    const group = countPaths(counts, restrictPaths({stage: first, outcome: path[first]}));
    const joint = jointCount(counts, path);
    return {prior: [group, total], branch: [joint, group], joint: [joint, total]} as const;
}

export function simplifyProbability(numerator: number, denominator: number): readonly [number, number] {
    const divisor = Number(rationalDivisor(BigInt(numerator), BigInt(denominator)));
    return [numerator / divisor, denominator / divisor];
}
