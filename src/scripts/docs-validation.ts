import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {AGENT_CONFIG_PATH, PACKAGE_PATH, agentPermissionDrift, packageScripts} from '../lib/agent-permissions.ts';
import {parseDocsSections, validateDocs, validateExternalDocuments, type DocsValidationResult} from '../lib/docs-validator.ts';
import {collectDocumentation} from '../lib/docs-discovery.ts';

/** The agent permission list is checked wherever one exists; a repository without it has no contract. */
function permissionListErrors(projectRoot: string): string[] {
    const configPath = join(projectRoot, AGENT_CONFIG_PATH);
    const packagePath = join(projectRoot, PACKAGE_PATH);
    if (!existsSync(configPath)) return [];
    return agentPermissionDrift(readFileSync(configPath, 'utf8'),
        existsSync(packagePath) ? readFileSync(packagePath, 'utf8') : '{}');
}

/** The npm scripts the command table must list; an absent or unreadable manifest has no contract here. */
function documentedScripts(projectRoot: string): string[] | undefined {
    const packagePath = join(projectRoot, PACKAGE_PATH);
    if (!existsSync(packagePath)) return undefined;
    try {
        return packageScripts(readFileSync(packagePath, 'utf8'));
    } catch {
        return undefined;
    }
}

/** Validate one repository and report through the caller's scoped output sink. */
export async function runDocsValidation(
    projectRoot: string,
    output: Pick<Console, 'log' | 'warn' | 'error'>,
): Promise<DocsValidationResult> {
    output.log(`\n=== Validating Documentation References ===`);
    const files = collectDocumentation(projectRoot);
    const result = validateDocs({
        files,
        docsSections: parseDocsSections(files.get('DOCS.md') ?? ''),
        exists: (relativePath: string) => existsSync(join(projectRoot, relativePath)),
        scripts: documentedScripts(projectRoot),
    });
    result.errors.push(...permissionListErrors(projectRoot));
    result.warnings.push(...await validateExternalDocuments(files));

    output.log(`\n--- Statistics ---`);
    output.log(`Reference Files:   ${result.stats.referenceFiles}`);
    output.log(`Harness Guides:    ${result.stats.guideFiles}`);
    output.log(`Files Scanned:     ${result.stats.filesScanned}`);
    output.log(`Rule IDs Defined:  ${result.stats.rulesDefined}`);
    output.log(`Rule IDs Cited:    ${result.stats.rulesCited}`);

    if (result.warnings.length > 0) {
        output.log(`\n--- Warnings (${result.warnings.length}) ---`);
        for (const warning of result.warnings) output.warn(`⚠️ ${warning}`);
    }
    if (result.errors.length > 0) {
        output.error(`\n--- Errors (${result.errors.length}) ---`);
        for (const error of result.errors) output.error(`❌ ${error}`);
        output.error(`\n❌ Documentation validation failed with ${result.errors.length} error(s).`);
    } else {
        output.log(`\n✅ Documentation references valid! No errors detected.`);
    }
    return result;
}
