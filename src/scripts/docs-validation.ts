import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {parseDocsSections, validateDocs, validateExternalDocuments, type DocsValidationResult} from '../lib/docs-validator.ts';
import {collectDocumentation} from '../lib/docs-discovery.ts';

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
    });
    result.warnings.push(...await validateExternalDocuments(files));

    output.log(`\n--- Statistics ---`);
    output.log(`Reference Files:   ${result.stats.referenceFiles}`);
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
