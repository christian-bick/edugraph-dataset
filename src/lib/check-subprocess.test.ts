import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {expect, it, vi} from 'vitest';
import {runNodeCheck} from './check-subprocess.ts';

const output = () => ({log: vi.fn(), warn: vi.fn(), error: vi.fn()});

it('preserves ordered diagnostics from a child', async () => {
    const sink = output();
    const child = "for (const method of ['log', 'warn', 'error']) process.send({method, args: [method, 7]})";
    expect(await runNodeCheck(tmpdir(), ['-e', child], sink, {orderedDiagnostics: true})).toBe(true);
    for (const method of ['log', 'warn', 'error'] as const) expect(sink[method]).toHaveBeenCalledWith(method, 7);
    expect(sink.log.mock.invocationCallOrder[0]).toBeLessThan(sink.warn.mock.invocationCallOrder[0]);
    expect(sink.warn.mock.invocationCallOrder[0]).toBeLessThan(sink.error.mock.invocationCallOrder[0]);
});

it('reports child output and a failing exit status', async () => {
    const sink = output();
    const child = "console.log('read'); console.error('invalid'); process.exitCode = 2";
    expect(await runNodeCheck(tmpdir(), ['-e', child], sink)).toBe(false);
    expect(sink.log).toHaveBeenCalledWith('read');
    expect(sink.error).toHaveBeenCalledWith('invalid');
});

it('rejects when the child cannot be started', async () => {
    await expect(runNodeCheck(join(tmpdir(), 'nonexistent-edugraph-check-cwd'), ['-v'], output())).rejects.toThrow();
});
