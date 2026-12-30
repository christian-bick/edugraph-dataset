import {fileURLToPath} from 'node:url';
import {GENERATION_CLI_OPTIONS, parseCliArgs} from '../lib/cli.ts';
import {routeEvidenceGeneration} from '../lib/evidence-generation.ts';
import {CONTAINER_GENERATION_VARIABLE} from '../lib/render-environment.ts';

async function main() {
    const args = parseCliArgs(process.argv.slice(2), GENERATION_CLI_OPTIONS);
    if (process.env[CONTAINER_GENERATION_VARIABLE] !== '1') {
        throw new Error('Dataset generation is container-only. Run npm run generate:dataset -- --spec=<spec_module>.');
    }
    const spec = args.value('spec');
    if (!spec) throw new Error('The --spec parameter is required.');
    const expected = process.env.EDUGRAPH_EVIDENCE_PIN;
    if (!expected) throw new Error('Missing host evidence pin. Run npm run generate:dataset through the host wrapper.');
    await routeEvidenceGeneration(fileURLToPath(new URL('../..', import.meta.url)), args, spec, expected);
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
