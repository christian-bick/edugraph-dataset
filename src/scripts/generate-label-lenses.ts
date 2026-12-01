import {mkdirSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildLabelLensRelease, parseLabelLensReleaseArgs, serializeLabelLensRelease} from '../lib/label-lens-release.ts';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
try {
    const {artifactPath, ...options} = parseLabelLensReleaseArgs(process.argv.slice(2), 'generate');
    const catalog = buildLabelLensRelease({projectRoot, ...options});
    const path = resolve(projectRoot, artifactPath);
    mkdirSync(dirname(path), {recursive: true});
    writeFileSync(path, serializeLabelLensRelease(catalog), 'utf8');
    console.log(`Label-lens catalog: ${path}`);
    console.log(`Dataset: ${catalog.dataset.repository}@${catalog.dataset.revision}; source: ${catalog.source.sha}`);
    console.log(`Lenses: ${catalog.catalog.lenses.length}; members: ${catalog.catalog.lenses.reduce((total, lens) => total + lens.members.length, 0)}`);
    console.log(`Lens policy: ${catalog.lens_policy_hash}`);
} catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
}
