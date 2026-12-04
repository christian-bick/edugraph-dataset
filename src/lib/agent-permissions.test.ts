import {describe, expect, it} from 'vitest';
import {AGENT_CONFIG_PATH, PACKAGE_PATH, agentPermissionDrift, allowedEntries, packageScripts,
    scriptPermission} from './agent-permissions.ts';

const config = (allow: unknown): string => JSON.stringify({permissions: {allow}});
const manifest = (...scripts: string[]): string =>
    JSON.stringify({scripts: Object.fromEntries(scripts.map(script => [script, 'run']))});

describe('agent permission list', () => {
    it('accepts a list that allows exactly the package scripts, in any order', () => {
        const allow = ['check:docs', 'test'].map(scriptPermission);
        expect(agentPermissionDrift(config(allow), manifest('test', 'check:docs'))).toEqual([]);
    });

    it('reports an entry for a script that no longer exists, with the fix', () => {
        const errors = agentPermissionDrift(config(['command(npm run test)', 'command(npm run sync:gcs)']), manifest('test'));
        expect(errors).toEqual([
            '.agents/config.json: "command(npm run sync:gcs)" names a script that package.json does not define. Remove the entry.',
        ]);
    });

    it('reports every script without an entry, in package order', () => {
        const errors = agentPermissionDrift(config(['command(npm run test)']), manifest('prune:temp', 'test', 'check'));
        expect(errors).toEqual([
            '.agents/config.json: the package.json script "prune:temp" has no entry. Add "command(npm run prune:temp)".',
            '.agents/config.json: the package.json script "check" has no entry. Add "command(npm run check)".',
        ]);
    });

    it('reports a duplicate once per repetition and still counts the script as allowed', () => {
        const entry = scriptPermission('test');
        expect(agentPermissionDrift(config([entry, entry, entry]), manifest('test'))).toEqual([
            '.agents/config.json: "command(npm run test)" is listed more than once. Remove the duplicate.',
            '.agents/config.json: "command(npm run test)" is listed more than once. Remove the duplicate.',
        ]);
    });

    it('leaves entries of another form alone, including npm run commands with arguments', () => {
        const allow = ['command(git status)', 'command(npm run test -- --watch)', 'read(docs/**)', scriptPermission('test')];
        expect(agentPermissionDrift(config(allow), manifest('test'))).toEqual([]);
    });

    it.each(['foo bar', 'build(prod)'])('accepts the suggested entry for the unusual script name "%s"', script => {
        expect(agentPermissionDrift(config([]), manifest(script))).toEqual([
            `.agents/config.json: the package.json script "${script}" has no entry. Add "command(npm run ${script})".`,
        ]);
        expect(agentPermissionDrift(config([scriptPermission(script)]), manifest(script))).toEqual([]);
    });

    it('asks for the exact entry when a near match differs by whitespace', () => {
        expect(agentPermissionDrift(config(['command(npm run test) ']), manifest('test'))).toEqual([
            '.agents/config.json: the package.json script "test" has no entry. Add "command(npm run test)".',
        ]);
    });

    it('treats a manifest without scripts as defining none', () => {
        expect(packageScripts('{"type":"module"}')).toEqual([]);
        expect(packageScripts('{"scripts":null}')).toEqual([]);
        expect(agentPermissionDrift(config([]), '{"type":"module"}')).toEqual([]);
        expect(agentPermissionDrift(config([scriptPermission('test')]), '{}')).toHaveLength(1);
    });

    it.each([
        ['{', `${AGENT_CONFIG_PATH}: is not valid JSON`],
        ['[]', `${AGENT_CONFIG_PATH}: must contain a JSON object.`],
        ['null', `${AGENT_CONFIG_PATH}: must contain a JSON object.`],
        ['{}', `${AGENT_CONFIG_PATH}: "permissions.allow" must be an array of strings.`],
        ['{"permissions":null}', `${AGENT_CONFIG_PATH}: "permissions.allow" must be an array of strings.`],
        ['{"permissions":{"allow":"all"}}', `${AGENT_CONFIG_PATH}: "permissions.allow" must be an array of strings.`],
        [config(['command(npm run test)', 7]), `${AGENT_CONFIG_PATH}: "permissions.allow" must be an array of strings.`],
    ])('reports the malformed configuration %s as one error', (source, message) => {
        const errors = agentPermissionDrift(source, manifest('test'));
        expect(errors).toHaveLength(1);
        expect(errors[0]).toContain(message);
        expect(() => allowedEntries(source)).toThrow(message);
    });

    it('reports a malformed package manifest as one error', () => {
        const errors = agentPermissionDrift(config([]), 'not json');
        expect(errors).toHaveLength(1);
        expect(errors[0]).toContain(`${PACKAGE_PATH}: is not valid JSON`);
    });
});
