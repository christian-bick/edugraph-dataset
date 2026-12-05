import {describe, expect, it} from 'vitest';
import {classifyReviewPolicyFile} from './review-policy-files.ts';

describe('repository policies that can change how a contribution is judged', () => {
    const surfaces: [string, string[]][] = [
        ['agents', [
            'AGENTS.md', 'src/spec/ccss/AGENTS.md', 'src/AGENTS.override.md', 'src/CLAUDE.md',
            '.agents/config.json', '.agents/skills/review-generator/SKILL.md',
            'src/.codex/config.toml', '.claude/settings.json', '.agents', 'src/lib/agent-permissions.ts',
            'src/lib/claude-skills-link.ts', 'src/lib/claude-skills-link.test.ts', 'src/scripts/link-claude-skills.ts',
        ]],
        ['review ownership or CI', [
            'CODEOWNERS', 'docs/CODEOWNERS', '.github/CODEOWNERS', '.github/workflows/validate.yml',
            '.github/workflows/release.yaml', '.github/actions/quality-gates/action.yml',
            '.github/actions/quality-gates/run.sh',
        ]],
        ['configuration', [
            'package.json', 'package-lock.json', '.gitignore', 'src/.gitattributes', '.nvmrc',
            'tsconfig.json', 'biome.json', 'vite.config.js', 'vite.node.config.js',
            'vitest.config.mts', 'src/test/setup.ts',
        ]],
        ['lint', [
            'lint/module-dependencies.config.js', 'lint/module-dependencies.js', 'lint/import-forms.js',
            'src/scripts/lint.ts', 'src/lib/lint.ts', 'src/lib/biome-script-imports.test.ts',
        ]],
        ['contributor rules', [
            'docs/README.md', 'docs/content-authoring.md', 'docs/checklist-view.md', 'docs/spec-general.md',
            'docs/label-policy.html', 'docs/harness/module-dependencies.md', 'docs/harness/checks.md',
            'docs/references/authoring.MD',
        ]],
        ['validation criteria', [
            'src/validation/label-dependency-coverage.ts', 'src/validation/vqa/system-instruction.md',
            'src/visuals/views/checklist.md', 'src/visuals/views/geometry/angle-measure/checklist.md',
            'src/lib/vqa-checklist.ts', 'src/lib/vqa-evaluator.ts', 'src/lib/vqa-policy.test.ts',
            'src/lib/vqa-cache-audit.ts', 'src/types/label-lenses.ts',
        ]],
        ['repository checks', [
            'src/scripts/check-all.ts', 'src/scripts/check-affected.ts', 'src/lib/development-plan.ts',
            'src/scripts/check-generator-coverage.it.test.ts', 'src/lib/generator-coverage.ts',
            'src/lib/spec-ownership-command.it.test.ts', 'src/lib/implementation-contracts.ts',
            'src/scripts/validate-implementation-contracts.ts', 'src/lib/docs-validator.ts',
            'src/lib/label-dependency-exemptions.test.ts', 'src/scripts/audit-label-dependencies-cli.ts',
            'src/scripts/report-splits.ts', 'src/lib/check-subprocess.ts',
            'src/lib/review-policy-files.ts', 'src/lib/review-policy-files.test.ts',
            'src/lib/review-policy-changes.ts', 'src/lib/review-policy-changes.test.ts',
            'src/scripts/review-policy-changes.ts', 'src/lib/cli.ts', 'src/lib/cli.test.ts',
        ]],
        ['regression expectation', [
            'src/lib/fixtures/dataset-manifest.graph.json', 'src/lib/dataset-manifest.test.ts',
            'src/lib/payload-family-contracts.it.test.ts', 'src/lib/__snapshots__/gate.test.ts.snap',
        ]],
    ];

    for (const [reason, paths] of surfaces) {
        it.each(paths)('explains why %s is reviewed', path => {
            expect(classifyReviewPolicyFile(path)).toContain(reason);
        });
    }

    it('recognizes the same rule with Windows separators and when an integration test uses TSX', () => {
        expect(classifyReviewPolicyFile('.\\src\\lib\\spec-ownership.it.test.tsx'))
            .toBe(classifyReviewPolicyFile('src/lib/spec-ownership.ts'));
    });

    it.each([
        'README.md', 'docs/history/008-label-dependencies.md', 'docs/plan/half-time-review/README.md',
        'cache/vqa-validation/dataset-ccss/numerical-data.jsonl', 'public/coverage/ccss-coverage.json',
        'src/generators/counting/counting-basic/spec.ts', 'src/generators/counting/counting-basic/generator.ts',
        'src/generators/counting/counting-basic/spec.test.ts', 'src/generators/counting/counting-basic/view.proof.test.tsx',
        'src/visuals/views/numbers/numbers-read-standard/view.tsx', 'src/visuals/views/shape/polyhedral-net-view-policy.ts',
        'src/visuals/views/statistics/data-context-fixtures.ts', 'src/spec/ccss/targets.ts',
        'src/types/problem-guards/polygon-area.test.ts', 'src/lib/random.test.ts', 'src/lib/dataset-manifest.ts',
        'src/lib/local-explorer-snapshot.ts', '.github/FUNDING.yml', 'firebase.json',
        'src/AGENTS.md.bak', 'docs/history/CODEOWNERS', 'linting/module-dependencies.js', 'src/lib/lint-example.ts',
    ])('leaves ordinary changes to %s out of the report', path => {
        expect(classifyReviewPolicyFile(path)).toBeUndefined();
    });
});
