import {labelDependencyActivation} from './label-dependency-activation.ts';

/** Coverage is domain-scoped; supplied-lens validity is checked in every domain. */
export const labelDependencyCoverage = {
    version: 3,
    scope: 'required-coverage-and-supplied-lenses',
    reportOnlyFacets: labelDependencyActivation.reportOnlyFacets,
    // Static selection omissions are advisory; finalized samples enforce completeness.
    // Contradictions and invalid contexts are still checked before generation.
    reportOnlyCompletenessKinds: labelDependencyActivation.reportOnlyCompletenessKinds
} as const;
