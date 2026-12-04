import {runLabelDependencyAuditCli} from '../lib/audit-label-dependencies.ts';

if (!await runLabelDependencyAuditCli(process.argv.slice(2))) process.exitCode = 1;
