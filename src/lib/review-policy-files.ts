type ReviewSurface = {
    reason: string;
    paths: readonly RegExp[];
    libraries?: readonly string[];
};

// Classify files that own a check, its criteria or its execution. A check can also
// import the ordinary content it evaluates.
const reviewSurfaces: readonly ReviewSurface[] = [
    {
        reason: 'Instructs agents or controls their permissions.',
        paths: [
            /(?:^|\/)(?:AGENTS(?:\.override)?|CLAUDE)\.md$/,
            /(?:^|\/)\.(?:agents|claude|codex)(?:\/|$)/,
            // Run by the SessionStart hook in .claude/settings.json.
            /^src\/scripts\/link-claude-skills\.ts$/,
        ],
        libraries: ['agent-permissions', 'claude-skills-link'],
    },
    {
        reason: 'Controls review ownership or CI execution.',
        paths: [
            /^(?:(?:\.github|docs)\/)?CODEOWNERS$/,
            /^\.github\/(?:workflows\/[^/]+\.ya?ml$|actions\/)/,
        ],
    },
    {
        reason: 'Defines tool versions, command routing, file discovery or test configuration.',
        paths: [
            /(?:^|\/)(?:package(?:-lock)?\.json|\.gitignore|\.gitattributes)$/,
            /^(?:\.nvmrc|\.npmrc|biome\.jsonc?|tsconfig(?:\.[^/]+)?\.json)$/,
            /^(?:vite|vitest|playwright)(?:\.[^/]+)?\.config\.[cm]?[jt]s$/,
            /^src\/test\/setup\.ts$/,
        ],
    },
    {
        reason: 'Defines the module boundary rules or how lint enforces them.',
        paths: [/^lint(?:\/|$)/, /^src\/scripts\/lint\.ts$/],
        libraries: ['lint', 'biome-import-forms', 'biome-script-imports'],
    },
    {
        reason: 'Defines contributor rules, review guidance or their task and command references.',
        // docs-validator treats Markdown outside plans and history as live references,
        // harness guides or contributor routing. The label-policy reference is HTML.
        paths: [/^docs\/(?!plan\/|history\/).+\.[mM][dD]$/, /^docs\/label-policy\.html$/],
    },
    {
        reason: 'Sets validation criteria, visual QA instructions or how evidence is evaluated.',
        paths: [
            /^src\/validation(?:\/|$)/,
            /^src\/visuals\/views\/(?:[^/]+\/)*checklist\.md$/,
            /^src\/types\/label-(?:dependencies|lenses)\.ts$/,
        ],
        libraries: [
            'vqa-checklist', 'vqa-policy', 'vqa-evaluator', 'vqa-review', 'vqa-cache', 'vqa-cache-audit',
            'validation-report',
        ],
    },
    {
        reason: 'Implements, selects or tests repository checks.',
        paths: [
            /^src\/scripts\/review-policy-changes\.ts$/,
            /^src\/scripts\/(?:(?:check|validate|audit)-[^/]+|report-splits|update-label-dependency-review)\.ts$/,
            /^src\/lib\/label-dependency-[^/]+\.ts$/,
        ],
        libraries: [
            'review-policy-files', 'review-policy-changes', 'cli', 'development-plan', 'check-subprocess',
            'check-affected-command', 'generator-coverage', 'docs-discovery', 'docs-validation', 'docs-validator',
            'implementation-audit', 'implementation-contracts', 'module-inventory', 'source-symbol-index',
            'generator-view-spec-validation', 'spec-contracts', 'spec-source-contracts', 'spec-ownership',
            'spec-ownership-command', 'spec-validator', 'standards-validation', 'scope-completeness',
            'label-architecture-audit', 'label-check', 'label-contracts', 'label-dependencies', 'label-lenses',
            'label-lens-release', 'audit-label-dependencies', 'audit-label-dependencies-command',
            'dataset-image-audit', 'asset-index', 'coverage-identity', 'split-integrity-check',
            'split-report', 'target-distinctness',
        ],
    },
    {
        reason: 'Records a shared regression expectation for the repository.',
        paths: [
            /^src\/lib\/fixtures\/dataset-manifest\.graph\.json$/,
            /^src\/lib\/(?:dataset-manifest|payload-family-contracts|inferred-labels-acceptance)(?:\.it|\.proof)?\.test\.ts$/,
            /^src\/lib\/__snapshots__\/[^/]+\.snap$/,
        ],
    },
];

/** Classify a repository-relative Git path, including a deleted path, without reading its contents. */
export function classifyReviewPolicyFile(path: string): string | undefined {
    const file = path.replaceAll('\\', '/').replace(/^(?:\.\/)+/, '');
    // Colocated tests of an enforcing module protect the same rule as the module.
    const testedFile = file.replace(/(?:\.(?:it|proof))?\.test\.tsx?$/, '.ts');
    const library = /^src\/lib\/([^/]+)\.ts$/.exec(testedFile)?.[1];
    return reviewSurfaces.find(surface =>
        (library !== undefined && surface.libraries?.includes(library)) ||
        surface.paths.some(pattern => pattern.test(file) || (file !== testedFile && pattern.test(testedFile)))
    )?.reason;
}
