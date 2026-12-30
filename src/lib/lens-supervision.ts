import type {MetadataRow} from './dataset-metadata.ts';
import {dependencyAuditResolvedAreas} from './label-dependency-audit.ts';
import {assessLabelDependencyCoverage, LABEL_DEPENDENCY_COVERAGE_HASH} from './label-dependency-coverage.ts';
import {labelLensRegistry} from './label-lenses.ts';
import type {LensSupervision} from '../types/lens-supervision.ts';

export const supervisionPolicyHash = LABEL_DEPENDENCY_COVERAGE_HASH;

/** Read the original owner row before compact release metadata discards Area provenance. */
export function assessLensSupervision(row: MetadataRow): LensSupervision {
    const {areas, issues} = dependencyAuditResolvedAreas(row);
    const labels = (row.labels ?? []).map(label => label.includes('://') ? label : 'http://edugraph.io/edu/' + label);
    const result = assessLabelDependencyCoverage({kind: 'sample', generatorId: row.generator, viewId: row.view,
        resolvedAreas: areas, labels, issues});
    const {activeLensIds, suppliedLensIds} = result;
    return {
        activeLensIds,
        advisories: result.advisories,
        failures: result.failures.map(failure => failure.message),
        decisions: labelLensRegistry.snapshot.lenses.map(({id}) => {
            const supplied = suppliedLensIds.includes(id);
            const active = activeLensIds.includes(id);
            const rules = [...result.checkedFacets, ...result.advisories].filter(key => key.endsWith('/' + id)
                || (id === 'referenceFrames' && key.endsWith('/concreteFrame'))).map(key => key.split('/')[0]);
            if (supplied) rules.push('gold');
            if (!active && !rules.length) rules.push(result.status === 'checked' ? 'unresolved-or-exempt' : result.status);
            return {id, state: supplied ? 'observed' : active ? 'inapplicable' : 'unobserved',
                ruleIds: [...new Set(rules)].sort()};
        })
    };
}
