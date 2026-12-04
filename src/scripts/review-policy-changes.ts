import {parseCliArgs} from '../lib/cli.ts';
import {reviewPolicyChanges} from '../lib/review-policy-changes.ts';

try {
    const args = parseCliArgs(process.argv.slice(2), {
        command: 'npm run review:policy --', values: ['base'], repeatableValues: ['file']
    });
    const report = reviewPolicyChanges(process.cwd(), args.value('base'), args.values('file'));
    console.log(JSON.stringify(report, null, 2));
} catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
}
