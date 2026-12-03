import {describe, expect, it} from 'vitest';
import {parseStoreRetentionArgs} from './store-retention-options.ts';

describe('retention command arguments', () => {
    it('defaults to preview and accepts explicit maintenance options and repeated pins', () => {
        expect(parseStoreRetentionArgs(['--spec=ccss'], '/project')).toMatchObject({
            options: {spec: 'ccss', projectRoot: '/project', keepGenerations: []}, apply: undefined, offline: false, json: false,
        });
        expect(parseStoreRetentionArgs(['--spec=ccss', '--explorer', '--retain-days=45', '--keep-generation=a',
            '--keep-generation=b', '--apply=reviewed-plan', '--offline', '--json'], '/project')).toEqual({
            options: {projectRoot: '/project', spec: 'ccss', explorer: true, retainDays: 45, keepGenerations: ['a', 'b']},
            apply: 'reviewed-plan', offline: true, json: true,
        });
    });

    it.each(['--apply=' + 'a'.repeat(64) + '=junk', '--spec=ccss=other', '--retain-days=30=garbage',
        '--keep-generation=a=', '--explorer=yes', '--json=true', '--retain-days=-1', '--retain-days', '--spec=', '--unknown'])
    ('rejects malformed option %s instead of silently truncating it', arg => {
        expect(() => parseStoreRetentionArgs([arg], '/project')).toThrow(/Unknown|requires|does not accept/);
    });

    it('rejects duplicate single-value options and meaningless maintenance acknowledgement', () => {
        expect(() => parseStoreRetentionArgs(['--spec=a', '--spec=b'], '/project')).toThrow('Duplicate option');
        expect(() => parseStoreRetentionArgs(['--offline'], '/project')).toThrow('only meaningful');
    });
});
