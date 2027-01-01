import {countPaths, type JointCountMatrix, jointCount, modelPaths, restrictPaths, type StagePath,
    twoStageContexts, type TwoStageExperimentProblem} from '../two-stage-experiments.ts';
import {isRecord} from './values.ts';

function isPath(value: unknown): value is StagePath {
    return Array.isArray(value) && value.length === 2 &&
        (value[0] === 0 || value[0] === 1 || value[0] === 2) && (value[1] === 0 || value[1] === 1);
}

function isMatrix(value: unknown): value is JointCountMatrix {
    return Array.isArray(value) && value.length === 3 && Array.from(value).every(row =>
        Array.isArray(row) && row.length === 2 && Array.from(row).every(count => Number.isSafeInteger(count) && count >= 1 && count <= 20));
}

export function isTwoStageExperimentProblem(value: unknown): value is TwoStageExperimentProblem {
    if (!isRecord(value) || value.kind !== 'two-stage-experiments' || typeof value.context !== 'string' ||
        !Object.hasOwn(twoStageContexts, value.context) || !isMatrix(value.counts) || !isRecord(value.query)) return false;
    const {counts, query} = value;
    if (query.kind === 'joint') {
        return Array.isArray(query.paths) && query.paths.length === 2 && isPath(query.paths[0]) && isPath(query.paths[1]) &&
            query.paths[0][0] !== query.paths[1][0] && query.paths[0][1] !== query.paths[1][1];
    }
    if (!isPath(query.path)) return false;
    const [row, column] = query.path;
    const priorGroup = countPaths(counts, restrictPaths({stage: 0, outcome: row}));
    const laterGroup = countPaths(counts, restrictPaths({stage: 1, outcome: column}));
    if (query.kind === 'conditioning') {
        return (query.given === 0 || query.given === 1) && priorGroup !== laterGroup;
    }
    return query.kind === 'reverse' &&
        jointCount(counts, query.path) * countPaths(counts, modelPaths) !== priorGroup * laterGroup;
}
