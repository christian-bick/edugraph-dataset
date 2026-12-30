import {mkdirSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createDrawLock, serializeDrawLock} from '../lib/evidence-draw-lock.ts';
import {fileURLToPath} from 'node:url';
import {parseCliArgs} from '../lib/cli.ts';
import {activateEvidence} from '../lib/evidence-recovery.ts';
import {auditEvidence, evidenceRoot, pinnedEvidence} from '../lib/evidence-pool.ts';
import {assertEvidencePin, copyEvidenceSnapshot, readEvidenceId, withEvidenceStage} from '../lib/evidence-store.ts';

async function main() {
    const args = parseCliArgs(process.argv.slice(2), {
        command: 'npx vite-node -c vite.node.config.js src/scripts/shared-evidence.ts', values: ['action', 'pin', 'artifact', 'root']
    });
    const projectRoot = fileURLToPath(new URL('../..', import.meta.url));
    const action = args.value('action');
    if (!action || !['restore', 'rollback', 'audit', 'lock', 'export'].includes(action)) {
        throw new Error('Choose --action=audit, lock, export, restore or rollback.');
    }
    const artifact = args.value('artifact');
    const id = args.value('pin');
    const root = args.value('root') ? resolve(args.value('root')!) : evidenceRoot(projectRoot);
    if (['export', 'restore', 'lock'].includes(action) !== Boolean(artifact)) throw new Error('Only lock, export and restore require --artifact=<directory>.');
    if (action !== 'audit' && !id) throw new Error('An explicit --pin=<sha256> is required.');
    const run = async () => {
        if (action === 'restore' || action === 'rollback') {
            return activateEvidence(projectRoot, root, id!, artifact ? resolve(artifact) : undefined);
        }
        const snapshot = pinnedEvidence(root, id);
        await auditEvidence(projectRoot, snapshot.manifest, {}, root);
        if (!id) assertEvidencePin(root, snapshot.id);
        if (action === 'lock') {
            const contents = serializeDrawLock(createDrawLock(snapshot.manifest));
            mkdirSync(artifact!, {recursive: true});
            writeFileSync(resolve(artifact!, 'draw-lock.json'), contents, {flag: 'wx'});
            writeFileSync(resolve(artifact!, 'shared-evidence.sha256'), snapshot.id + '\n', {flag: 'wx'});
        }
        if (action !== 'export') return snapshot;
        const destination = resolve(artifact!);
        return withEvidenceStage(destination, readEvidenceId(destination),
            async () => copyEvidenceSnapshot(root, destination, snapshot));
    };
    const {id: pin, manifest} = await run();
    console.log(JSON.stringify({action, pin, specs: manifest.specs, images: manifest.samples.length,
        historicalReviews: manifest.historical.length, paths: manifest.paths.length, renders: 0, liveReviews: 0}));
}
main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
