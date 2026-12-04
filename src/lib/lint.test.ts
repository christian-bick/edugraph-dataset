import {execFileSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, rmSync, unlinkSync, writeFileSync} from 'node:fs';
import {dirname, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {ESLint} from 'eslint';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {checkLint, lintRepository} from './lint.ts';

const fixtures = fileURLToPath(new URL('../../temp/lint/runner/', import.meta.url));
const config = new URL('../../eslint.config.mjs', import.meta.url).href;
let root: string;

function write(file: string, content = ''): void {
    const path = resolve(root, file);
    mkdirSync(dirname(path), {recursive: true});
    writeFileSync(path, content);
}

beforeEach(() => {
    mkdirSync(fixtures, {recursive: true});
    root = mkdtempSync(resolve(fixtures, 'repo-'));
    execFileSync('git', ['init', '-q'], {cwd: root});
    write('eslint.config.mjs', `import config from ${JSON.stringify(config)};
        export default [...config, {settings: {'edugraph/repositoryRoot': import.meta.dirname}}];`);
    write('src/scripts/cli.ts');
    write('scripts/launcher.mjs');
});

afterEach(() => rmSync(root, {recursive: true, force: true}));

describe('repository ESLint runner', () => {
    it('enforces the configured root through a nested flat config and an inline disable comment', async () => {
        write('src/feature/eslint.config.mjs', "export {default} from '../../eslint.config.mjs';");
        write('src/feature/use.ts', "// eslint-disable-next-line edugraph/no-script-imports\nimport '../scripts/cli.ts';");
        const [result] = await new ESLint({cwd: resolve(root, 'src/feature')}).lintFiles(['use.ts']);
        expect(result.messages).toContainEqual(expect.objectContaining({
            ruleId: 'edugraph/no-script-imports', severity: 2, line: 2, column: 8,
            message: 'Imports script src/scripts/cli.ts. Invoke the command or move the shared operation to src/lib/.',
        }));
    });

    it('lints tracked and unignored JS/TS, including root configs, tests and scripts', async () => {
        write('.gitignore', 'out/\ntemp/\nnode_modules/\n');
        write('out/bundle.js', "import '../scripts/launcher.mjs';");
        write('out/tracked.js', "import '../scripts/launcher.mjs';");
        write('src/temp/copy.ts', "import '../scripts/cli.ts';");
        write('node_modules/pkg/index.js', "import '../../scripts/launcher.mjs';");
        write('node_modules/pkg/tracked.js', "import '../../scripts/launcher.mjs';");
        write('vite.config.js', "import './scripts/launcher.mjs';");
        write('src/scripts/peer.cts', "require('./cli');");
        write('src/use.test.tsx', "import './scripts/cli.ts';");
        write('src/deleted.jsx', "import './scripts/cli.ts';");
        execFileSync('git', ['add', '-f', '--', 'out/tracked.js', 'node_modules/pkg/tracked.js', 'src/deleted.jsx'], {cwd: root});
        unlinkSync(resolve(root, 'src/deleted.jsx'));
        const paths = async (files?: string[]) => (await lintRepository(root, files))
            .filter(result => result.errorCount).map(result => relative(root, result.filePath).replaceAll('\\', '/')).sort();
        expect(await paths()).toEqual(['node_modules/pkg/tracked.js', 'out/tracked.js', 'src/scripts/peer.cts', 'src/use.test.tsx', 'vite.config.js']);
        const scoped = process.platform === 'win32' ? './src\\scripts\\PEER.cts' : './src\\scripts\\peer.cts';
        expect(await paths([scoped, resolve(root, 'src/use.test.tsx')])).toEqual(['src/scripts/peer.cts', 'src/use.test.tsx']);
        expect(await lintRepository(root, [])).toEqual([]);
    });

    it('reports native rule and parser diagnostics with a source path, line and column', async () => {
        const output = {log: vi.fn(), error: vi.fn()};
        expect(await checkLint(root, undefined, output)).toBe(true);
        expect(output.log).toHaveBeenCalledWith('ESLint passed (3 files).');
        write('src/use.ts', "import './scripts/cli.ts';");
        write('src/broken.ts', 'const = ;');
        write('src/warn.ts', '// eslint-disable-next-line edugraph/no-script-imports\nexport {};');
        expect(await checkLint(root, ['src/use.ts', 'src/broken.ts', 'src/warn.ts'], output)).toBe(false);
        expect(output.error).toHaveBeenCalledWith(expect.stringMatching(/^src\/use\.ts:1:8 Imports script src\/scripts\/cli\.ts.*\[edugraph\/no-script-imports\]$/));
        expect(output.error).toHaveBeenCalledWith(expect.stringMatching(/^src\/broken\.ts:1:\d+ Parsing error:/));
        expect(output.log).toHaveBeenCalledWith(expect.stringContaining('src/warn.ts:1:1'));
    });
});
