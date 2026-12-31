import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {isDeepStrictEqual} from 'node:util';
import {resolveOntologyProvenance, type OntologyProvenance} from './coverage-identity.ts';
import {labelLensRegistry} from './label-lenses.ts';
import {parseCliArgs} from './cli.ts';

export const LABEL_LENS_RELEASE_SCHEMA_VERSION = 2;
export const LABEL_LENS_FILE = 'label-lenses.json';
export const LENS_SUPERVISION_FILE = 'lens-supervision.json';
export const DEFAULT_LABEL_LENS_REPOSITORY = 'christian-bick/edugraph-exercises';
const require = createRequire(import.meta.url);
const installedOntologyVersion: string = require('edugraph-ts/package.json').version;

/** Release sidecar; public image metadata and the authored catalog remain separate. */
export interface LabelLensRelease {
    schema_version: 2;
    supervision: {filename: typeof LENS_SUPERVISION_FILE; schema_version: 1};
    dataset: {repository: string; revision: string};
    source: {sha: string};
    ontology: OntologyProvenance;
    lens_policy_hash: string;
    catalog: typeof labelLensRegistry.snapshot;
}

export interface LabelLensReleaseOptions {
    projectRoot: string;
    repository: string;
    revision: string;
    /** Defaults to the checked-out HEAD; callers cannot claim a different source. */
    sourceSha?: string;
}

/** Build from the installed registry and exact locked ontology, never from supplied JSON. */
export function buildLabelLensRelease(options: LabelLensReleaseOptions): LabelLensRelease {
    if (!/^[A-Za-z0-9][A-Za-z0-9_.-]*\/[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(options.repository)) {
        throw new Error('Label-lens dataset repository must be an owner/name identifier.');
    }
    const releaseTag = /^v(\d+\.\d+\.\d+)(?:-\d+)?$/.exec(options.revision);
    if (!releaseTag && !/^[a-f0-9]{40}$/.test(options.revision)) {
        throw new Error('Label-lens dataset revision must be an immutable release tag or full commit SHA.');
    }
    const ontology = resolveOntologyProvenance(options.projectRoot);
    if (ontology.version.replace(/^v/, '') !== installedOntologyVersion.replace(/^v/, '')) {
        throw new Error('Installed label-lens ontology version differs from the locked ontology provenance.');
    }
    if (releaseTag && releaseTag[1] !== ontology.version.replace(/^v/, '')) {
        throw new Error('Label-lens dataset release version must align with the ontology version.');
    }
    const gitOptions = {cwd: options.projectRoot, encoding: 'utf8' as const};
    const head = execFileSync('git', ['rev-parse', '--verify', 'HEAD'], gitOptions).trim();
    if (!/^[a-f0-9]{40}$/.test(head)) throw new Error('Cannot resolve a full label-lens source commit SHA.');
    if (options.sourceSha !== undefined && options.sourceSha !== head) {
        throw new Error('Label-lens source SHA must match the checked-out HEAD.');
    }
    if (execFileSync('git', ['status', '--porcelain=v1', '--untracked-files=all'], gitOptions).trim()) {
        throw new Error('Label-lens release export and validation require a clean source worktree; ignored outputs are allowed.');
    }
    return {
        schema_version: LABEL_LENS_RELEASE_SCHEMA_VERSION,
        supervision: {filename: LENS_SUPERVISION_FILE, schema_version: 1},
        dataset: {repository: options.repository, revision: options.revision},
        source: {sha: head}, ontology,
        lens_policy_hash: labelLensRegistry.policyHash,
        catalog: structuredClone(labelLensRegistry.snapshot)
    };
}

/** Exact semantic comparison accepts object-key order, but preserves canonical array order. */
export function labelLensReleaseIssues(value: unknown, expected: LabelLensRelease): string[] {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return ['Label-lens catalog must be a JSON object.'];
    const record = value as Record<string, unknown>;
    const issues: string[] = [];
    if (!isDeepStrictEqual(Object.keys(record).sort(), Object.keys(expected).sort())) {
        issues.push('Label-lens catalog has missing or unexpected fields.');
    }
    for (const field of Object.keys(expected) as (keyof LabelLensRelease)[]) {
        if (!isDeepStrictEqual(record[field], expected[field])) issues.push(`Label-lens ${field} differs from the current source, ontology or expected release provenance.`);
    }
    return issues;
}

/** Stable bytes: no build clock, machine paths or runtime-specific fields. */
export function serializeLabelLensRelease(catalog: LabelLensRelease): string {
    return `${JSON.stringify(catalog, null, 2)}\n`;
}

/** Both CLIs require independently supplied release identity rather than trusting the sidecar. */
export function parseLabelLensReleaseArgs(args: readonly string[], mode: 'generate' | 'validate'): {
    artifactPath: string; repository: string; revision: string; sourceSha?: string;
} {
    const pathOption = mode === 'generate' ? 'output' : 'catalog';
    const parsed = parseCliArgs(args, {
        command: `npm run ${mode}:label-lenses --`,
        values: [pathOption, 'revision', 'repository', 'source-sha']
    });
    const required = (key: string) => {
        const value = parsed.value(key);
        if (!value) throw new Error(`Missing required --${key}=<value>.`);
        return value;
    };
    return {artifactPath: required(pathOption), revision: required('revision'),
        repository: parsed.value('repository') ?? DEFAULT_LABEL_LENS_REPOSITORY,
        ...(parsed.value('source-sha') ? {sourceSha: parsed.value('source-sha')!} : {})};
}
