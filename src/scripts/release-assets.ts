import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseCliArgs} from '../lib/cli.ts';
import {restoreReleaseAssets, stageReleaseAssets} from '../lib/release-assets.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));
try {
    const args = process.argv.slice(2);
    const paths = args.includes('--action=stage') ? ['coverage-dir', 'index', 'lenses'] : ['input-dir', 'release'];
    const parsed = parseCliArgs(args, {
        command: 'npx vite-node -c vite.node.config.js src/scripts/release-assets.ts',
        values: ['action', 'revision', 'source-sha', 'output-dir', ...paths]
    });
    const required = (name: string) => {
        const value = parsed.value(name);
        if (!value) throw new Error('Missing required option --' + name);
        return value;
    };
    const path = (name: string) => resolve(root, required(name));
    const options = {revision: required('revision'), sourceSha: required('source-sha'), outputDir: path('output-dir')};
    const action = required('action');
    if (action === 'stage') {
        stageReleaseAssets({...options, coverageDir: path('coverage-dir'), index: path('index'), lenses: path('lenses')});
    } else if (action === 'restore') {
        restoreReleaseAssets({...options, inputDir: path('input-dir'), release: path('release')});
    } else throw new Error('Expected --action=stage or --action=restore.');
    console.log('Verified release assets for ' + options.revision + ' at ' + options.outputDir);
} catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
}
