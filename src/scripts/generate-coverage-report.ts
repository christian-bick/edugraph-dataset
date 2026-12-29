import {fileURLToPath} from 'node:url';
import {getCliOption, parseCliArgs} from '../lib/cli.ts';
import {writeCoverageReport} from '../lib/coverage-report.ts';

try {
    const args = parseCliArgs(process.argv.slice(2), {command: 'npm run report:coverage --', values: ['spec']});
    const spec = getCliOption(args, 'spec');
    if (!spec) throw new Error('Usage: npm run report:coverage -- --spec=<module|union>');
    const root = fileURLToPath(new URL('../..', import.meta.url));
    const report = await writeCoverageReport(root, spec);
    console.log(`Analyzed modules: ${report.modules.join(', ')}`);
    console.log(`Report generated successfully at ${report.reportPath}`);
    console.log(`- Total Items: ${report.total}`);
    console.log(`- Unique Labels Found: ${report.labels}`);
    console.log(`- Unique Combinations Found: ${report.combinations}`);
} catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
}
