import {type EvidenceManifest, selectPhysicalEvidence, withEvidencePartners} from './evidence-manifest.ts';
import type {AnnotationSnapshot} from './label-dependency-inspection.ts';

/** One inspection session per verified manifest. Each consumer still gets its own
 * selection checks and complete findings, even when it owns no physical draws. */
export function annotationSnapshots(manifest: EvidenceManifest, generationId: string,
    specs: readonly string[], includePartners: boolean) {
    const shared: AnnotationSnapshot['shared'] = {subjects: new WeakMap(), evaluations: new WeakMap()};
    const referenced = new Set(selectPhysicalEvidence(manifest, specs).samples);
    return specs.map(spec => {
        const {samples} = selectPhysicalEvidence(manifest, [spec]);
        if (!samples.length) throw new Error(`No shared samples for ${spec}. Run generation first.`);
        // Inspect any otherwise unreferenced companion once without giving it credit.
        const inspected = [...samples];
        if (includePartners && referenced.size < manifest.samples.length) {
            for (const partner of withEvidencePartners(manifest, samples)) {
                if (!referenced.has(partner)) inspected.push(partner);
                referenced.add(partner);
            }
        }
        const snapshot: AnnotationSnapshot = {
            generationId, shared,
            rows: split => inspected.filter(s => s.split === split).map(s => s.row)
        };
        return {spec, snapshot, samples};
    });
}
