import {afterEach, describe, expect, it, vi} from 'vitest';
import {GENERATION_CLI_OPTIONS, VALIDATION_CLI_OPTIONS, getCliOption, parseCliArgs} from './cli.ts';

const definition = {
    command: 'npm run example --', values: ['spec', 'output-dir'], flags: ['affected'],
    repeatableValues: ['keep-generation']
};

afterEach(() => vi.unstubAllEnvs());

describe('strict CLI parsing', () => {
    it('parses exact options, flags and explicit repeatable values without truncating values', () => {
        const args = parseCliArgs(['--spec=ccss', '--affected', '--output-dir=temp/a=b',
            '--keep-generation=one', '--keep-generation=two'], definition);
        expect(args.value('spec')).toBe('ccss');
        expect(args.value('output-dir')).toBe('temp/a=b');
        expect(args.flag('affected')).toBe(true);
        expect(args.flag('missing')).toBe(false);
        expect(args.value('missing')).toBeUndefined();
        expect(args.values('missing')).toEqual([]);
        expect(args.values('keep-generation')).toEqual(['one', 'two']);
        args.values('keep-generation').push('unrelated');
        expect(args.values('keep-generation')).toEqual(['one', 'two']);
    });

    it.each(['--affectd', '--respec=ccss', '--spec', '--spec=', '--spec= ', '--affected=true',
        '-s', 'ccss', '--', '--constructor=value'])('rejects invalid argument %s with usage', arg => {
        expect(() => parseCliArgs([arg], definition)).toThrow('Usage: npm run example --');
    });

    it.each([['--spec=one', '--spec=two'], ['--affected', '--affected']])(
        'rejects duplicate singleton options %j', (...args) => {
            expect(() => parseCliArgs(args, definition)).toThrow('Duplicate option');
        }
    );

    it('accepts empty invocations and rejects arguments for a command without options', () => {
        expect(parseCliArgs([], {command: 'npm run merge:dataset'}).value('spec')).toBeUndefined();
        expect(() => parseCliArgs(['--spec=ccss'], {command: 'npm run merge:dataset'}))
            .toThrow('Usage: npm run merge:dataset');
    });

    it('rejects a misspelled generation scope and accepts every supported generation option', () => {
        expect(() => parseCliArgs(['--spec=ccss', '--affectd'], GENERATION_CLI_OPTIONS))
            .toThrow('Unknown option');
        const args = parseCliArgs(['--spec=ccss', '--generator=g', '--view=v', '--concurrency=2',
            '--affected', '--rebuild-graph', '--training-only', '--from-lock'], GENERATION_CLI_OPTIONS);
        expect(args.flag('from-lock')).toBe(true);
        expect(args.value('generator')).toBe('g');
        expect(() => parseCliArgs(['--reset-graph'], GENERATION_CLI_OPTIONS)).toThrow('Unknown option');
    });

    it('never interprets generator or view text inside a report path as scope', () => {
        const args = parseCliArgs(['--spec=ccss', '--report=temp/generator=foo/view=bar', '--ci'],
            VALIDATION_CLI_OPTIONS);
        expect(args.value('report')).toBe('temp/generator=foo/view=bar');
        expect(args.value('generator')).toBeUndefined();
        expect(args.value('view')).toBeUndefined();
        expect(args.flag('ci')).toBe(true);
    });
});

describe('npm option compatibility', () => {
    it('keeps npm-config precedence for callers that opt into it', () => {
        vi.stubEnv('npm_config_spec', 'environment');
        const args = parseCliArgs(['--spec=argument'], definition);
        expect(getCliOption(args, 'spec')).toBe('environment');
        expect(getCliOption(['--spec=argument'], 'spec')).toBe('environment');
        expect(args.value('spec')).toBe('argument');
        vi.stubEnv('npm_config_output_dir', 'temp/environment');
        expect(getCliOption(args, 'output-dir')).toBe('temp/environment');
    });

    it('falls back to exact arguments without confusing names or embedded values', () => {
        vi.stubEnv('npm_config_spec', '');
        expect(getCliOption(parseCliArgs(['--spec=ccss'], definition), 'spec')).toBe('ccss');
        expect(getCliOption(['--respec=other', '--spec=ccss'], 'spec')).toBe('ccss');
        expect(getCliOption(['--output-dir=spec=other'], 'spec')).toBeUndefined();
        expect(getCliOption(['--spec='], 'spec')).toBeUndefined();
    });
});
