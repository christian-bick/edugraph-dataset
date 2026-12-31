import type {MetadataRow} from './dataset-metadata.ts';
import {dependencyAuditResolvedAreas} from './label-dependency-audit.ts';
import {assessLabelDependencyCoverage, LABEL_DEPENDENCY_COVERAGE_HASH} from './label-dependency-coverage.ts';
import type {LensSupervision} from '../types/lens-supervision.ts';

export const supervisionPolicyHash = LABEL_DEPENDENCY_COVERAGE_HASH;

/** Read the original owner row before compact release metadata discards Area provenance. */
export function assessLensSupervision(row: MetadataRow): LensSupervision {
    const {areas, issues} = dependencyAuditResolvedAreas(row);
    const labels = (row.labels ?? []).map(label => label.includes('://') ? label : 'http://edugraph.io/edu/' + label);
    const result = assessLabelDependencyCoverage({kind: 'sample', generatorId: row.generator, viewId: row.view,
        resolvedAreas: areas, labels, issues});
    const {activeLensIds, decisions, advisories, failures} = result;
    return {activeLensIds, decisions, advisories, failures: failures.map(failure => failure.message)};
}
