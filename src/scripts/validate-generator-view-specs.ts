import {parseCliArgs} from '../lib/cli.ts';
import {validateSpecs} from '../lib/generator-view-spec-validation.ts';

parseCliArgs(process.argv.slice(2), {command: 'npm run check:generator-view-specs'});

await validateSpecs().then(valid => {
    process.exitCode = valid ? 0 : 1;
}).catch(error => {
    console.error(error);
    process.exitCode = 1;
});
