import {getCliOption, parseCliArgs} from '../lib/cli.ts';
import {runLabelDependencyAudit} from './audit-label-dependencies.ts';

const errorMessage = (error: unknown) => error instanceof Error ? error.message : String(error);

async function main(): Promise<void> {
    const args = parseCliArgs(process.argv.slice(2), {
        command: 'npm run audit:label-dependencies --',
        values: ['spec', 'output-dir', 'max-selections'],
        flags: ['strict']
    });
    const limitArg = getCliOption(args, 'max-selections');
    const valid = await runLabelDependencyAudit({
        strict: args.flag('strict'),
        spec: getCliOption(args, 'spec'),
        outputDir: getCliOption(args, 'output-dir'),
        maxSelections: limitArg === undefined ? undefined : Number(limitArg)
    });
    if (!valid) process.exitCode = 1;
}

await main().catch(error => {
    console.error(errorMessage(error));
    process.exitCode = 1;
});
