import {describe, expect, it} from 'vitest';
import {parseStoreRetentionArgs} from './store-retention-options.ts';

describe('retention command arguments', () => {
    const first = '1'.repeat(64);
    const second = 'b'.repeat(64);
    it('defaults to preview and accepts explicit maintenance options and repeated pins', () => {
        expect(parseStoreRetentionArgs(['--shared'], '/project')).toEqual({
            options: {shared: true, projectRoot: '/project', keepPins: []}, apply: undefined, offline: false, json: false
        });
        expect(parseStoreRetentionArgs(['--explorer'], '/project')).toMatchObject({options: {explorer: true}});
        expect(parseStoreRetentionArgs(['--shared', '--explorer', '--retain-days=45', '--keep-pin=' + first,
            '--keep-pin=' + second, '--apply=' + first, '--offline', '--json'], '/project')).toEqual({
            options: {projectRoot: '/project', shared: true, explorer: true, retainDays: 45, keepPins: [first, second]},
            apply: first, offline: true, json: true
        });
    });

    it.each(['--apply=' + first + '=junk', '--spec=ccss', '--keep-generation=' + first, '--retain-days=30=garbage',
        '--keep-pin=' + first + '=', '--keep-pin=invalid', '--explorer=yes', '--json=true', '--retain-days=-1',
        '--retain-days=0', '--retain-days=999999999999999999999', '--retain-days', '--shared=true', '--unknown'])
    ('rejects malformed or retired option %s instead of silently truncating it', arg => {
        expect(() => parseStoreRetentionArgs([arg], '/project')).toThrow(/Unknown|Invalid|requires|does not accept/);
    });

    it('requires explicit selection, maintenance acknowledgement and the correct store for pins', () => {
        expect(() => parseStoreRetentionArgs(['--shared', '--shared'], '/project')).toThrow('Duplicate option');
        expect(() => parseStoreRetentionArgs(['--offline'], '/project')).toThrow('only meaningful');
        expect(() => parseStoreRetentionArgs(['--apply=' + first], '/project')).toThrow('requires --offline');
        expect(() => parseStoreRetentionArgs(['--json'], '/project')).toThrow('Select');
        expect(() => parseStoreRetentionArgs(['--explorer', '--keep-pin=' + first], '/project')).toThrow('pins require');
    });
});
