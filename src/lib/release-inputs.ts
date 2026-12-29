import {execFileSync} from 'node:child_process';
import {parseCliArgs} from './cli.ts';
import {digestFile} from './content-identity.ts';
import {drawLockPath, readReleasePin} from './evidence-store.ts';
import {buildLabelLensRelease, DEFAULT_LABEL_LENS_REPOSITORY} from './label-lens-release.ts';
import {listUnionSpecs} from './spec-catalog.ts';

export interface ReleaseInputs {
    revision: string;
    sourceSha: string;
    generatedAt: string;
    pin: string;
    specNames: string[];
    reviews: string;
    policy: string;
    drawLock: string;
}

export function releaseOptions(args: string[]) {
    const options = parseCliArgs(args, {
        command: 'npm run prepare:release or verify:release --',
        values: ['action', 'revision', 'source-sha', 'digest']
    });
    const action = options.value('action');
    const revision = options.value('revision');
    const sourceSha = options.value('source-sha');
    const digest = options.value('digest');
    if (!revision || !/^v\d+\.\d+\.\d+(?:-\d+)?$/.test(revision) || !sourceSha || !/^[a-f0-9]{40}$/.test(sourceSha)) {
        throw new Error('Expected --revision=<version-tag> and --source-sha=<full-commit>.');
    }
    if (action === 'prepare' && !digest) return {revision, sourceSha};
    if (action === 'verify' && digest && /^[a-f0-9]{64}$/.test(digest)) return {revision, sourceSha, digest};
    throw new Error('Only verify:release requires and accepts --digest=<receipt-sha256>.');
}

/** Use the commit clock for both the index and the content-addressed coverage filenames. */
export async function releaseInputs(projectRoot: string, revision: string, sourceSha: string): Promise<ReleaseInputs> {
    // Includes clean Git status, expected HEAD, revision, installed ontology and lockfile checks.
    buildLabelLensRelease({projectRoot, revision, sourceSha, repository: DEFAULT_LABEL_LENS_REPOSITORY});
    const git = (...args: string[]) => execFileSync('git', args, {cwd: projectRoot, encoding: 'utf8'}).trim();
    const pin = readReleasePin(projectRoot);
    if (pin !== git('show', 'HEAD:data/release/shared-evidence.sha256')) {
        throw new Error('Working evidence pin differs from the release commit.');
    }
    const specNames = await listUnionSpecs();
    if (!specNames.length || specNames.some(spec => !/^[a-z0-9][a-z0-9_-]*$/.test(spec))) {
        throw new Error('Expected at least one valid release module.');
    }
    return {
        revision, sourceSha, generatedAt: new Date(Number(git('show', '-s', '--format=%ct', 'HEAD')) * 1000).toISOString(),
        pin, specNames, reviews: git('rev-parse', 'HEAD:cache/vqa-validation'), policy: git('rev-parse', 'HEAD:src/validation'),
        drawLock: digestFile(drawLockPath(projectRoot)).sha256
    };
}
