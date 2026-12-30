import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {getCliOption, parseCliArgs} from '../lib/cli.ts';
import {isUnionSpec, unionOutDir} from '../lib/dataset-paths.ts';
import {auditEvidenceImages, auditPublishedImages, formatDatasetImageAudit} from '../lib/dataset-image-audit.ts';
import {currentReportEvidence, physicalEvidenceForSpec} from '../lib/evidence-reports.ts';
import {assertEvidencePin, evidenceRoot} from '../lib/evidence-store.ts';

try {
    const args = parseCliArgs(process.argv.slice(2), {command: 'npm run audit:images --', values: ['spec']});
    const spec = getCliOption(args, 'spec');
    if (!spec) throw new Error('Usage: npm run audit:images -- --spec=<module|union>');
    const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
    const snapshot = isUnionSpec(spec) ? null : await currentReportEvidence(root);
    const audit = snapshot
        ? auditEvidenceImages(evidenceRoot(root), physicalEvidenceForSpec(snapshot.manifest, spec))
        : auditPublishedImages(unionOutDir(root));
    if (snapshot) assertEvidencePin(evidenceRoot(root), snapshot.id);
    console.log(formatDatasetImageAudit(audit));
    if (audit.issues.length > 0) process.exitCode = 1;
} catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
}
