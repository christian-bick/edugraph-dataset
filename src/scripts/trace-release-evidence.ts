import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {parseCliArgs} from '../lib/cli.ts';
import {traceReleaseEvidence} from '../lib/release-evidence.ts';

const args = parseCliArgs(process.argv.slice(2), {
    command: 'npx vite-node -c vite.node.config.js src/scripts/trace-release-evidence.ts',
    values: ['spec', 'index', 'revision', 'repository', 'baseline']
});
const required = (name: string) => {
    const value = args.value(name);
    if (!value) throw new Error(`Missing required --${name}=<value>.`);
    return value;
};

const report = await traceReleaseEvidence({
    projectRoot: resolve('.'),
    specNames: required('spec').split(','),
    revision: required('revision'),
    repository: args.value('repository') ?? 'christian-bick/edugraph-exercises',
    index: JSON.parse(readFileSync(required('index'), 'utf8')),
    baseline: args.value('baseline')
});
console.log(JSON.stringify(report, null, 2));
