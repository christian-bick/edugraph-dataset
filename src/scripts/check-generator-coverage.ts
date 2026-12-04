import fs from 'fs';
import path from 'path';
import {getCliOption, parseCliArgs} from '../lib/cli.ts';
import {GENERATOR_COVERAGE_EXCLUDE, GENERATOR_COVERAGE_INCLUDE} from '../lib/generator-coverage.ts';

const PROJECT_ROOT = path.resolve('.');
const COVERAGE_JSON_PATH = path.join(PROJECT_ROOT, 'coverage', 'coverage-summary.json');

const STATEMENT_THRESHOLD = 85.0;
const BRANCH_THRESHOLD = 60.0;

function runCoverageCheck() {
    const args = parseCliArgs(process.argv.slice(2), {
        command: 'npx vite-node -c vite.node.config.js src/scripts/check-generator-coverage.ts', values: ['files']
    });
    console.log('=== Initiating Code Coverage Validation ===\n');

    if (!fs.existsSync(COVERAGE_JSON_PATH)) {
        console.error(`❌ Error: Coverage summary JSON not found at ${COVERAGE_JSON_PATH}`);
        console.error('Run "npm run test:coverage", which writes it and then runs this check; "npm run test" does not.');
        process.exit(1);
    }

    const coverageData = JSON.parse(fs.readFileSync(COVERAGE_JSON_PATH, 'utf-8'));
    const requested = getCliOption(args, 'files');
    const sourceRoot = path.join(PROJECT_ROOT, 'src');
    const requestedFiles = new Set(requested
        ? requested.split(',').filter(Boolean).map(file => path.resolve(PROJECT_ROOT, file))
        : fs.globSync(GENERATOR_COVERAGE_INCLUDE, {cwd: sourceRoot, exclude: GENERATOR_COVERAGE_EXCLUDE})
            .map(file => path.resolve(sourceRoot, file)));
    
    let allPassed = true;
    const reportLines: string[] = [];

    reportLines.push('# Generator Code Coverage Report');
    reportLines.push('');
    reportLines.push('| Generator | Statement % | Branch % | Status |');
    reportLines.push('| :--- | :---: | :---: | :---: |');

    const coveredFiles = new Set<string>();
    for (const [filePath, metrics] of Object.entries(coverageData) as [string, any][]) {
        if (filePath === 'total') continue;
        const absolutePath = path.resolve(filePath);
        if (!requestedFiles.has(absolutePath)) continue;
        coveredFiles.add(absolutePath);

        // Extract relative file path for clean formatting
        const relativePath = path.relative(PROJECT_ROOT, filePath).replace(/\\/g, '/');
        
        const stmtPct = metrics.statements.pct;
        const branchPct = metrics.branches.pct;

        const stmtPassed = stmtPct >= STATEMENT_THRESHOLD;
        const branchPassed = branchPct >= BRANCH_THRESHOLD;
        const passed = stmtPassed && branchPassed;

        if (!passed) {
            allPassed = false;
        }

        const statusLabel = passed ? '✅ PASS' : '❌ FAIL';
        reportLines.push(`| [${relativePath}](${relativePath}) | ${stmtPct}% | ${branchPct}% | ${statusLabel} |`);
    }
    for (const missing of requestedFiles) {
        if (coveredFiles.has(missing)) continue;
        allPassed = false;
        const relativePath = path.relative(PROJECT_ROOT, missing).replace(/\\/g, '/');
        reportLines.push(`| [${relativePath}](${relativePath}) | — | — | ❌ MISSING |`);
    }

    reportLines.push('');
    reportLines.push(`*Thresholds: Statements >= ${STATEMENT_THRESHOLD}%, Branches >= ${BRANCH_THRESHOLD}%*`);

    const reportContent = reportLines.join('\n');
    console.log(reportContent);

    // Save report as a local artifact markdown file so the user can easily click/view it
    const artifactPath = path.join(PROJECT_ROOT, 'coverage', 'generator-coverage-report.md');
    fs.writeFileSync(artifactPath, reportContent, 'utf-8');
    const relativeArtifactPath = path.relative(PROJECT_ROOT, artifactPath).replace(/\\/g, '/');
    console.log(`\nReport saved to: ${relativeArtifactPath}\n`);

    if (!allPassed) {
        console.error('❌ Code coverage check failed. Some files do not meet the minimum thresholds.');
        process.exit(1);
    } else {
        console.log('✅ All checked files passed minimum coverage thresholds!');
        process.exit(0);
    }
}

runCoverageCheck();
