import {readFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildLabelLensRelease, labelLensReleaseIssues, parseLabelLensReleaseArgs} from '../lib/label-lens-release.ts';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
try {
    const {artifactPath, ...options} = parseLabelLensReleaseArgs(process.argv.slice(2), 'validate');
    const expected = buildLabelLensRelease({projectRoot, ...options});
    const path = resolve(projectRoot, artifactPath);
    const issues = labelLensReleaseIssues(JSON.parse(readFileSync(path, 'utf8')), expected);
    if (issues.length) throw new Error(`Label-lens validation failed:\n${issues.map(issue => `- ${issue}`).join('\n')}`);
    console.log(`Label-lens catalog valid: ${path}`);
    console.log(`Dataset: ${expected.dataset.repository}@${expected.dataset.revision}; source: ${expected.source.sha}`);
    console.log(`Lens policy: ${expected.lens_policy_hash}`);
} catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
}
