import {mkdirSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createDrawLock, serializeDrawLock} from '../lib/evidence-draw-lock.ts';
import {fileURLToPath} from 'node:url';
import {parseCliArgs} from '../lib/cli.ts';
import {type EvidenceManifest} from '../lib/evidence-manifest.ts';
import {activateEvidence, adoptEvidence} from '../lib/evidence-migration.ts';
import {auditEvidence, evidenceRoot} from '../lib/evidence-pool.ts';
import {copyEvidenceSnapshot, readEvidenceStore} from '../lib/evidence-store.ts';

async function main() {
    const args = parseCliArgs(process.argv.slice(2), {
        command: 'npx vite-node -c vite.node.config.js src/scripts/shared-evidence.ts', values: ['action', 'spec', 'pin', 'artifact', 'root']
    });
    const projectRoot = fileURLToPath(new URL('../..', import.meta.url));
    const action = args.value('action');
    const artifact = args.value('artifact');
    const id = args.value('pin');
    const root = args.value('root') ? resolve(args.value('root')!) : evidenceRoot(projectRoot);
    if (action !== 'adopt' && args.value('spec')) throw new Error('Only adoption accepts an explicit --spec list.');
    if (action === 'adopt' && (id || artifact || args.value('root'))) throw new Error('Adoption only accepts --spec.');
    if (['export', 'restore', 'lock'].includes(action ?? '') !== Boolean(artifact)) throw new Error('Only lock, export and restore require --artifact=<directory>.');
    if (action !== 'adopt' && action !== 'audit' && !id) throw new Error('An explicit --pin=<sha256> is required.');
    const run = async () => {
        switch (action) {
            case 'adopt': return adoptEvidence(projectRoot, args.value('spec')?.split(','));
            case 'restore':
            case 'rollback': return activateEvidence(projectRoot, root, id!, artifact ? resolve(artifact) : undefined);
            case 'audit':
            case 'lock':
            case 'export': {
                const snapshot = readEvidenceStore<EvidenceManifest>(root, id);
                if (!snapshot) throw new Error('No shared evidence snapshot. Restore a verified artifact with --pin.');
                await auditEvidence(projectRoot, snapshot.manifest, {}, root);
                if (action === 'lock') {
                    const contents = serializeDrawLock(createDrawLock(snapshot.manifest));
                    mkdirSync(artifact!, {recursive: true});
                    writeFileSync(resolve(artifact!, 'draw-lock.json'), contents, {flag: 'wx'});
                    writeFileSync(resolve(artifact!, 'shared-evidence.sha256'), snapshot.id + '\n', {flag: 'wx'});
                }
                return action === 'export'
                    ? copyEvidenceSnapshot<EvidenceManifest>(root, resolve(artifact!), snapshot.id) : snapshot;
            }
            default: throw new Error('Choose --action=adopt, audit, lock, export, restore or rollback.');
        }
    };
    const {id: pin, manifest} = await run();
    console.log(JSON.stringify({action, pin, specs: manifest.specs, images: manifest.samples.length,
        historicalReviews: manifest.historical.length, paths: manifest.paths.length, renders: 0, liveReviews: 0}));
}
main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
