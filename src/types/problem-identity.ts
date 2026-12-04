import type {MeasurementLinePlotFractionProblem} from './problems.ts';

interface ProblemIdentityProjection {
    kind: string;
    version: string;
    project(data: object): object;
}

// The manifest sees the catalog type name. Fingerprinting sees the root payload's kind.
const byProblemType = new Map<string, ProblemIdentityProjection>([
    ['MeasurementLinePlotFractionProblem', {
        kind: 'beaker-liquid-line-plot' satisfies MeasurementLinePlotFractionProblem['kind'],
        version: 'beaker-observation-multiset-v1',
        project(data) {
            if (!('observationNumerators' in data) || !Array.isArray(data.observationNumerators)) return data;
            // Indistinguishable beakers form a multiset. The arithmetic relation retains its operand order.
            return {...data, observationNumerators: [...data.observationNumerators].sort((a, b) => a - b)};
        }
    }]
]);
const byPayloadKind = new Map([...byProblemType.values()].map(policy => [policy.kind, policy]));

export function problemIdentityVersion(problemType: string | null | undefined): string | undefined {
    return problemType == null ? undefined : byProblemType.get(problemType)?.version;
}

/** Project only the root payload. Nested values retain the owning family's representation. */
export function projectProblemIdentityData(data: unknown): unknown {
    if (typeof data !== 'object' || data === null || !('kind' in data) || typeof data.kind !== 'string') return data;
    return byPayloadKind.get(data.kind)?.project(data) ?? data;
}
