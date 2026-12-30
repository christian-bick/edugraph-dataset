import 'dotenv/config';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {VALIDATION_CLI_OPTIONS, getCliOption, parseCliArgs} from '../lib/cli.ts';
import {isUnionSpec} from '../lib/dataset-paths.ts';
import {validateSharedEvidence} from '../lib/evidence-validation.ts';

const PROJECT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

async function main() {
    const args = parseCliArgs(process.argv.slice(2), VALIDATION_CLI_OPTIONS);

    const targetGenerator = args.value('generator') ?? process.env.npm_config_generator;
    const targetView = args.value('view') ?? process.env.npm_config_view;
    const force = args.flag('force') || process.env.npm_config_force === 'true' || process.env.npm_config_force === '';
    const retryFailed = args.flag('retry-failed') || process.env.npm_config_retry_failed === 'true' || process.env.npm_config_retry_failed === '';
    const auditMode = args.flag('audit') || args.flag('ci') || process.env.npm_config_audit === 'true' || process.env.npm_config_audit === '';
    const reportOnly = args.flag('report-only') || process.env.npm_config_report_only === 'true' || process.env.npm_config_report_only === '';
    const logPrompts = args.flag('log-prompts') || process.env.npm_config_log_prompts === 'true' || process.env.npm_config_log_prompts === '';
    const concurrencyOption = args.value('concurrency');
    const evaluationConcurrency = concurrencyOption === undefined ? 3 : Number(concurrencyOption);
    if (!Number.isInteger(evaluationConcurrency) || evaluationConcurrency < 1) {
        throw new Error(`Invalid --concurrency value "${concurrencyOption}"; expected a positive integer.`);
    }

    const specName = getCliOption(args, 'spec');
    if (!specName) {
        console.error('❌ Error: The --spec parameter is required.');
        console.error('Usage: npm run validate:dataset -- --spec=<spec_module> [--generator=X] [--view=Y] [--rebuild-graph] [--force|--retry-failed] [--concurrency=N] [--log-prompts] [--report-only] [--report=<path>]');
        process.exit(1);
    }
    if (isUnionSpec(specName)) {
        console.error(`❌ Error: the union dataset is not validated directly.`);
        console.error('Every sample in it was already validated in its own standard — validate those instead,');
        console.error('e.g. npm run validate:dataset -- --spec=ccss');
        process.exit(1);
    }
    const reportOverride = getCliOption(args, 'report');

    if (auditMode && (targetGenerator || targetView)) {
        throw new Error('Strict --audit requires the complete dataset; remove --generator and --view filters.');
    }

    await validateSharedEvidence(PROJECT_ROOT, specName, {
        audit: auditMode, reportOnly, generator: targetGenerator, view: targetView, reportPath: reportOverride,
        force, retryFailed, logPrompt: logPrompts, concurrency: evaluationConcurrency
    });
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
