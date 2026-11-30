import {labelDependencyActivation} from './label-dependency-activation.ts';

/** Annotation completeness is universal within the activation policy's Area allowlist. */
export const labelDependencyCoverage = {
    version: 2,
    scope: 'all-eligible-annotations',
    reportOnlyFacets: labelDependencyActivation.reportOnlyFacets,
    // Static selection omissions are advisory; finalized samples enforce completeness.
    // Contradictions and invalid contexts are still checked before generation.
    reportOnlyCompletenessKinds: labelDependencyActivation.reportOnlyCompletenessKinds
} as const;
