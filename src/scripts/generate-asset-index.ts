import {parseCliArgs} from '../lib/cli.ts';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { buildAssetIndexBundle } from '../lib/asset-index-builder.ts';
import {publishAssetIndex} from '../lib/evidence-release.ts';

const PROJECT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = parseCliArgs(process.argv.slice(2), {
    command: 'npm run generate:asset-index --',
    values: ['output', 'repository', 'revision']
});

const requireOption = (name: string): string => {
    const value = args.value(name);
    if (!value) throw new Error(`Missing required --${name}=<value>.`);
    return value;
};
const outputPath = resolve(PROJECT_ROOT, requireOption('output'));
const repository = args.value('repository') ?? 'christian-bick/edugraph-exercises';
const revision = requireOption('revision');

async function main(): Promise<void> {
    const bundle = await buildAssetIndexBundle({
        projectRoot: PROJECT_ROOT,
        repository,
        revision,
        requireMergedUnion: true,
    });

    publishAssetIndex(PROJECT_ROOT, outputPath, bundle);
    const {index} = bundle;

    console.log(`Asset index: ${outputPath}`);
    console.log(`Dataset:     ${repository}@${revision}`);
    console.log(`Label sets:  ${index.label_sets.length}`);
    console.log(`Samples:     ${index.label_sets.reduce((sum, group) => sum + group.samples.length, 0)}`);
}

main().catch(error => {
    console.error(error);
    process.exit(1);
});
