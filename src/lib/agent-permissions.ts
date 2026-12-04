/**
 * Keeps the agent permission list in step with the npm scripts. The list pre-approves every
 * repository script, so a renamed or removed script leaves a dead entry behind and a new
 * script prompts for approval until someone remembers to add it.
 */

export const AGENT_CONFIG_PATH = '.agents/config.json';
export const PACKAGE_PATH = 'package.json';

const NPM_RUN_ENTRY = /^command\(npm run ([^()\s]+)\)$/;

export const scriptPermission = (script: string): string => `command(npm run ${script})`;

function parseObject(source: string, path: string): Record<string, unknown> {
    let parsed: unknown;
    try {
        parsed = JSON.parse(source);
    } catch (error) {
        throw new Error(`${path}: is not valid JSON (${error instanceof Error ? error.message : String(error)}).`);
    }
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        throw new Error(`${path}: must contain a JSON object.`);
    }
    return parsed as Record<string, unknown>;
}

/** The `permissions.allow` entries of the agent configuration, in file order. */
export function allowedEntries(configSource: string): string[] {
    const permissions = parseObject(configSource, AGENT_CONFIG_PATH).permissions;
    const allow = typeof permissions === 'object' && permissions !== null
        ? (permissions as Record<string, unknown>).allow
        : undefined;
    if (!Array.isArray(allow) || allow.some(entry => typeof entry !== 'string')) {
        throw new Error(`${AGENT_CONFIG_PATH}: "permissions.allow" must be an array of strings.`);
    }
    return allow as string[];
}

/** The npm script names of a package manifest, in file order. */
export function packageScripts(packageSource: string): string[] {
    const scripts = parseObject(packageSource, PACKAGE_PATH).scripts;
    return typeof scripts === 'object' && scripts !== null ? Object.keys(scripts) : [];
}

/**
 * Reports every difference between the allowed `npm run` commands and the package scripts.
 * Entries of any other form are outside this contract and are left alone.
 */
export function agentPermissionDrift(configSource: string, packageSource: string): string[] {
    let entries: string[];
    let scripts: string[];
    try {
        entries = allowedEntries(configSource);
        scripts = packageScripts(packageSource);
    } catch (error) {
        return [error instanceof Error ? error.message : String(error)];
    }
    const defined = new Set(scripts);
    const allowed = new Set<string>();
    const errors: string[] = [];
    for (const entry of entries) {
        const script = entry.match(NPM_RUN_ENTRY)?.[1];
        if (script === undefined) continue;
        if (allowed.has(script)) {
            errors.push(`${AGENT_CONFIG_PATH}: "${entry}" is listed more than once. Remove the duplicate.`);
        } else if (!defined.has(script)) {
            errors.push(`${AGENT_CONFIG_PATH}: "${entry}" names a script that ${PACKAGE_PATH} does not define. Remove the entry.`);
        }
        allowed.add(script);
    }
    for (const script of scripts) {
        // The exact entry also counts, so a script name the pattern cannot parse can still satisfy the gate.
        if (!allowed.has(script) && !entries.includes(scriptPermission(script))) {
            errors.push(`${AGENT_CONFIG_PATH}: the ${PACKAGE_PATH} script "${script}" has no entry. Add "${scriptPermission(script)}".`);
        }
    }
    return errors;
}
