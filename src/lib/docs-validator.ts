/**
 * Structural validation for the reference library under `docs/`.
 *
 * The library is the single source of truth for module authoring rules, and
 * everything else (DOCS.md, AGENTS.md, the skills) points into it by stable
 * rule ID. None of that is enforced by the type system, so this validator
 * checks the wiring: that every local cited rule exists, checked links resolve, and
 * every reference file keeps the structure the review skills navigate by.
 *
 * Harness guides under `docs/harness/` describe mechanisms and define no rules.
 * An agent reads one only when the index routes a task to it, so the routing is
 * checked here, as is the command table of DOCS.md that points into them.
 */

/** Prefixes of the rule ID taxonomy. `TSPEC` must precede `SPEC` in the alternation. */
const RULE_ID_PATTERN = String.raw`(?:TSPEC|SPEC|CHK|IMPL)-[GV]?\d+`;

const RULE_ID = new RegExp(String.raw`\b${RULE_ID_PATTERN}\b`, 'g');
const RULE_HEADING = new RegExp(String.raw`^###\s+(${RULE_ID_PATTERN})\b`, 'gm');
const HEADING = /^#{1,6} (.+)$/gm;
const MARKDOWN_LINK = /\[[^\]]*\]\(([^)\s]+)\)/g;
const DOCS_SECTION_REF = /DOCS\.md\s*§\s*([0-9]+[a-z]?)/g;
const DOCS_PATH_REF = /docs\/([a-z0-9_./-]+\.md)/gi;
const PROTOCOL = /^[a-z][a-z0-9+.-]*:/i;
const EXTERNAL_URL = /(?:\b[a-z][a-z0-9+.-]*:\/\/|(?<![\w:/])\/\/)[^\s<>()[\]`"']+/gi;

export const REFERENCE_DIR = 'docs/';
export const REFERENCE_INDEX = 'docs/README.md';
export const GUIDE_DIR = 'docs/harness/';
const GUIDE_CODE_SPAN = /`(harness\/[^`\s]+\.md)`/g;
export const COMMAND_INDEX = 'DOCS.md';
export const COMMAND_INDEX_SECTION = '3';
export const AUDIT_HEADING = '## Audit';

export interface DocsValidationStats {
    referenceFiles: number;
    guideFiles: number;
    filesScanned: number;
    rulesDefined: number;
    rulesCited: number;
}

export interface DocsValidationResult {
    errors: string[];
    warnings: string[];
    stats: DocsValidationStats;
}

export interface DocsValidationInput {
    /** Every participating markdown file, keyed by repo-relative path with forward slashes. */
    files: Map<string, string>;
    /** Section identifiers defined in DOCS.md (e.g. "4", "4b"). */
    docsSections: Set<string>;
    /** Existence predicate for link targets outside `files`, given a repo-relative path. */
    exists: (repoRelativePath: string) => boolean;
    /** npm script names that the command table of DOCS.md must list. Omit to skip the check. */
    scripts?: readonly string[];
}

export type DocumentationRole = 'reference' | 'guide' | 'plan' | 'history' | 'consumer';

/** Only the reference library defines rules; guides, plans and skills cite those rules. */
export function documentationRole(path: string): DocumentationRole {
    if (path.startsWith('docs/plan/')) return 'plan';
    if (path.startsWith('docs/history/')) return 'history';
    if (path.startsWith(GUIDE_DIR)) return 'guide';
    if (path.startsWith(REFERENCE_DIR) && path !== REFERENCE_INDEX) return 'reference';
    return 'consumer';
}

export function isReferenceFile(path: string): boolean {
    return documentationRole(path) === 'reference';
}

export function isGuideFile(path: string): boolean {
    return documentationRole(path) === 'guide';
}

/** Reproduces GitHub's heading-to-anchor slug: strip punctuation, spaces to hyphens. */
export function slugifyHeading(heading: string): string {
    return heading
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9 \-_]/g, '')
        .replace(/ /g, '-');
}

/** Resolves a relative markdown link target against the linking file's directory. */
export function resolveRelative(fromFile: string, target: string): string {
    const segments = fromFile.split('/').slice(0, -1).concat(target.split('/'));
    const out: string[] = [];
    for (const segment of segments) {
        if (segment === '' || segment === '.') continue;
        if (segment === '..') out.pop();
        else out.push(segment);
    }
    return out.join('/');
}

const matchAll = (content: string, re: RegExp): RegExpMatchArray[] =>
    [...content.matchAll(new RegExp(re.source, re.flags))];

/** Maps each defined rule ID to the reference files defining it. */
export function collectRuleDefinitions(files: Map<string, string>): Map<string, string[]> {
    const definitions = new Map<string, string[]>();
    for (const [path, content] of files) {
        if (!isReferenceFile(path)) continue;
        for (const match of matchAll(content, RULE_HEADING)) {
            const id = match[1];
            if (!definitions.has(id)) definitions.set(id, []);
            definitions.get(id)!.push(path);
        }
    }
    return definitions;
}

/** Extracts the trailing `## Audit` section of a reference file, or null if absent. */
export function extractAuditSection(content: string): string | null {
    const start = content.indexOf(AUDIT_HEADING);
    if (start < 0) return null;
    const rest = content.slice(start + AUDIT_HEADING.length);
    const next = rest.search(/^## /m);
    return next < 0 ? rest : rest.slice(0, next);
}

function validateLinks(
    path: string,
    content: string,
    input: DocsValidationInput,
    anchorsByFile: Map<string, Set<string>>,
    errors: string[],
    warnings: string[]
): void {
    for (const match of matchAll(content, MARKDOWN_LINK)) {
        const target = match[1];
        if (target.startsWith('#')) {
            const anchors = anchorsByFile.get(path)!;
            if (!anchors.has(target.slice(1))) {
                errors.push(`${path}: link to unknown anchor "${target}" in this file.`);
            }
            continue;
        }
        if (PROTOCOL.test(target) || target.startsWith('//')) {
            if (target.startsWith('file:')) {
                warnings.push(`${path}: machine-specific absolute link "${target}" — use a repo-relative path.`);
            }
            continue;
        }

        const [rawPath, anchor] = target.split('#');
        const resolved = resolveRelative(path, rawPath);
        if (!input.files.has(resolved) && !input.exists(resolved)) {
            errors.push(`${path}: link target "${target}" does not exist (resolved to ${resolved}).`);
            continue;
        }
        if (anchor && anchorsByFile.has(resolved) && !anchorsByFile.get(resolved)!.has(anchor)) {
            errors.push(`${path}: link to unknown anchor "#${anchor}" in ${resolved}.`);
        }
    }
}

/** Blanks fenced code blocks, keeping every offset, so a `## ` line inside one is not a heading. */
function blankFences(content: string): string {
    let fenced = false;
    return content.split('\n').map(line => {
        const fence = /^\s*(?:```|~~~)/.test(line);
        if (fence) fenced = !fenced;
        return fenced || fence ? line.replace(/[^\r]/g, ' ') : line;
    }).join('\n');
}

/** The body of one numbered `## <id>. <title>` section of DOCS.md, or null when it is absent. */
export function docsSection(docsContent: string, id: string): string | null {
    const outline = blankFences(docsContent);
    const heading = matchAll(outline, /^## ([0-9]+[a-z]?)\..*$/gm).find(match => match[1] === id);
    if (heading === undefined) return null;
    const start = heading.index! + heading[0].length;
    const next = outline.slice(start).search(/^## /m);
    return next < 0 ? docsContent.slice(start) : docsContent.slice(start, start + next);
}

/** A script name as it can follow `npm run`: it ends before sentence punctuation. */
const SCRIPT_NAME = String.raw`[\w@/+-](?:[\w:.@/+-]*[\w@/+-])?`;
// The name must end where it is captured: `build(prod)` is not a mention of `build`, nor `test:all(` of `test`.
const NPM_RUN_MENTION = new RegExp(String.raw`(?<![\w-])npm run (${SCRIPT_NAME})(?![\w@/+(-]|[:.][\w@/+-])`, 'g');
const PLAIN_SCRIPT_NAME = new RegExp(`^${SCRIPT_NAME}$`);

/** The script names that the text mentions as `npm run <script>`, in order of first mention. */
export function mentionedScripts(text: string): string[] {
    return [...new Set(matchAll(text, NPM_RUN_MENTION).map(match => match[1]))];
}

/** The scripts that the text does not name as `npm run <script>`; a longer script name is not a mention. */
export function unlistedScripts(text: string, scripts: readonly string[]): string[] {
    const mentioned = new Set(mentionedScripts(text));
    // A name the mention pattern cannot capture whole is looked up literally.
    return scripts.filter(script => PLAIN_SCRIPT_NAME.test(script)
        ? !mentioned.has(script)
        : !text.includes(`npm run ${script}`));
}

/** The `npm run <script>` mentions of the text that name no known script. */
export function unknownScriptMentions(text: string, scripts: readonly string[]): string[] {
    const known = new Set(scripts);
    return mentionedScripts(text).filter(script => !known.has(script));
}

/** Repo-relative paths that the Markdown links of one file point to, without anchors. */
export function linkedPaths(path: string, content: string): Set<string> {
    return new Set(matchAll(content, MARKDOWN_LINK)
        .map(match => match[1])
        .filter(target => !target.startsWith('#') && !PROTOCOL.test(target) && !target.startsWith('//'))
        .map(target => resolveRelative(path, target.split('#')[0])));
}

/** Advisory remote Markdown checks: one bounded fetch per document, without recursive validation. */
export async function validateExternalDocuments(
    files: Map<string, string>,
    fetchDocument: typeof fetch = fetch
): Promise<string[]> {
    const documents = new Map<string, Set<string>>();
    const warnings: string[] = [];
    for (const content of files.values()) {
        for (const match of matchAll(content, EXTERNAL_URL)) {
            try {
                const url = new URL(match[0].startsWith('//') ? `https:${match[0]}` : match[0]);
                if (!['http:', 'https:'].includes(url.protocol) || !/\.md$/i.test(url.pathname)) continue;
                const anchor = decodeURIComponent(url.hash.slice(1));
                url.hash = '';
                if (url.hostname === 'github.com' && /^\/[^/]+\/[^/]+\/blob\//.test(url.pathname)) {
                    url.hostname = 'raw.githubusercontent.com';
                    url.pathname = url.pathname.replace('/blob/', '/');
                }
                if (!documents.has(url.href)) documents.set(url.href, new Set());
                if (anchor) documents.get(url.href)!.add(anchor);
            } catch {
                warnings.push(`Invalid external document URL: ${match[0]}`);
            }
        }
    }

    for (const [url, requestedAnchors] of documents) {
        try {
            const response = await fetchDocument(url, { signal: AbortSignal.timeout(5_000) });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            if (response.headers.get('content-type')?.includes('text/html')) {
                throw new Error('received HTML instead of Markdown');
            }
            const content = await response.text();
            const anchors = new Set(matchAll(content, HEADING).map(match => slugifyHeading(match[1])));
            for (const anchor of requestedAnchors) {
                if (!anchors.has(anchor)) warnings.push(`External document ${url}: unknown anchor "#${anchor}".`);
            }
        } catch (error) {
            warnings.push(`Could not check external document ${url}: ${error instanceof Error ? error.message : String(error)}.`);
        }
    }
    return warnings;
}

/**
 * Validates rule ID wiring, link integrity and reference file structure across
 * the documentation set. Errors are contract violations that break navigation;
 * warnings are drift that a human should look at but that still resolves.
 */
export function validateDocs(input: DocsValidationInput): DocsValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    const definitions = collectRuleDefinitions(input.files);
    const cited = new Set<string>();

    for (const [id, paths] of definitions) {
        if (paths.length > 1) {
            errors.push(`Rule ${id} is defined in multiple files: ${paths.join(', ')}. Rule IDs must be unique.`);
        }
    }

    const anchorsByFile = new Map<string, Set<string>>();
    for (const [path, content] of input.files) {
        anchorsByFile.set(path, new Set(matchAll(content, HEADING).map(m => slugifyHeading(m[1]))));
    }

    for (const [path, content] of input.files) {
        // Paths and rule-like fragments inside URLs belong to that document, not this repository.
        const localReferences = content.replace(EXTERNAL_URL, ' ');
        for (const match of matchAll(localReferences, RULE_ID)) {
            const id = match[0];
            cited.add(id);
            if (!definitions.has(id)) {
                errors.push(`${path}: cites rule ${id}, which is not defined in ${REFERENCE_DIR}.`);
            }
        }

        for (const match of matchAll(localReferences, DOCS_PATH_REF)) {
            const referenced = `${REFERENCE_DIR}${match[1]}`;
            if (!input.files.has(referenced)) {
                errors.push(`${path}: references "${referenced}", which does not exist.`);
            }
        }

        for (const match of matchAll(localReferences, DOCS_SECTION_REF)) {
            if (!input.docsSections.has(match[1])) {
                errors.push(`${path}: references DOCS.md § ${match[1]}, which is not a section of DOCS.md.`);
            }
        }

        validateLinks(path, content, input, anchorsByFile, errors, warnings);
    }

    const index = input.files.get(REFERENCE_INDEX);
    for (const [path, content] of input.files) {
        if (!isReferenceFile(path)) continue;

        const audit = extractAuditSection(content);
        if (audit === null) {
            errors.push(`${path}: has no "${AUDIT_HEADING}" section. Review skills navigate to it by heading.`);
        } else {
            const uncovered = [...definitions]
                .filter(([, paths]) => paths.includes(path))
                .map(([id]) => id)
                .filter(id => !new RegExp(String.raw`\b${id}\b`).test(audit));
            if (uncovered.length > 0) {
                warnings.push(`${path}: rule(s) ${uncovered.join(', ')} defined but absent from its Audit section.`);
            }
        }

        if (index !== undefined && !index.includes(path.slice(REFERENCE_DIR.length))) {
            warnings.push(`${path}: not linked from ${REFERENCE_INDEX}.`);
        }
    }

    if (index !== undefined) {
        const indexLinks = linkedPaths(REFERENCE_INDEX, index);
        for (const path of input.files.keys()) {
            if (!isGuideFile(path) || indexLinks.has(path)) continue;
            errors.push(`${path}: not routed from ${REFERENCE_INDEX}. A harness guide is read only when the index links it and routes a task to it.`);
        }
        // The routing table names guides as bare code spans, which the link check does not see.
        for (const match of matchAll(index, GUIDE_CODE_SPAN)) {
            const routed = `${REFERENCE_DIR}${match[1]}`;
            if (!input.files.has(routed)) {
                errors.push(`${REFERENCE_INDEX}: routes a task to "${match[1]}", which does not exist.`);
            }
        }
    }

    // An empty script list is a repository without commands to document, not a broken table.
    const commandIndex = input.files.get(COMMAND_INDEX);
    if (input.scripts !== undefined && input.scripts.length > 0 && commandIndex !== undefined) {
        const table = docsSection(commandIndex, COMMAND_INDEX_SECTION);
        if (table === null) {
            errors.push(`${COMMAND_INDEX}: has no section ${COMMAND_INDEX_SECTION} to hold the command table.`);
        } else {
            for (const script of unlistedScripts(table, input.scripts)) {
                errors.push(`${COMMAND_INDEX}: § ${COMMAND_INDEX_SECTION} does not list the npm script "${script}". Add a row with "npm run ${script}".`);
            }
            for (const script of unknownScriptMentions(table, input.scripts)) {
                errors.push(`${COMMAND_INDEX}: § ${COMMAND_INDEX_SECTION} names the npm script "${script}", which package.json does not define. Remove or correct the row.`);
            }
        }
    }

    return {
        errors,
        warnings,
        stats: {
            referenceFiles: [...input.files.keys()].filter(isReferenceFile).length,
            guideFiles: [...input.files.keys()].filter(isGuideFile).length,
            filesScanned: input.files.size,
            rulesDefined: definitions.size,
            rulesCited: cited.size,
        },
    };
}

/** Parses the section identifiers of DOCS.md from its `## <id>. <title>` headings. */
export function parseDocsSections(docsContent: string): Set<string> {
    return new Set(
        matchAll(blankFences(docsContent), /^## ([0-9]+[a-z]?)\./gm).map(m => m[1])
    );
}
