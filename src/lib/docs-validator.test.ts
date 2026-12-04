import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    collectRuleDefinitions,
    docsSection,
    documentationRole,
    extractAuditSection,
    isGuideFile,
    isReferenceFile,
    linkedPaths,
    mentionedScripts,
    parseDocsSections,
    resolveRelative,
    slugifyHeading,
    unknownScriptMentions,
    unlistedScripts,
    validateDocs,
    validateExternalDocuments,
    type DocsValidationInput,
} from './docs-validator.ts';

const CLEAN_INDEX = `# EduGraph Reference Library

- [spec-general.md](spec-general.md)
`;

const CLEAN_REFERENCE = `# Spec Rules — General

### SPEC-1 — Matching is one-directional

Body text.

## Audit

- [ ] **SPEC-1** — capabilities are equal or more specific.
`;

const CLEAN_DOCS = `# Technical Documentation

## 1. Architecture Overview

Authoring rules live in [spec-general.md](docs/spec-general.md); see \`SPEC-1\`.
`;

function buildInput(overrides: Record<string, string | null> = {}): DocsValidationInput {
    const files = new Map<string, string>([
        ['docs/README.md', CLEAN_INDEX],
        ['docs/spec-general.md', CLEAN_REFERENCE],
        ['DOCS.md', CLEAN_DOCS],
    ]);
    for (const [path, content] of Object.entries(overrides)) {
        if (content === null) files.delete(path);
        else files.set(path, content);
    }
    return {
        files,
        docsSections: parseDocsSections(files.get('DOCS.md') ?? ''),
        exists: () => false,
    };
}

describe('slugifyHeading', () => {
    it('lowercases and hyphenates a plain heading', () => {
        expect(slugifyHeading('Audit')).toBe('audit');
        expect(slugifyHeading('Rules And Things')).toBe('rules-and-things');
    });

    it('drops punctuation, leaving a double hyphen where an em dash was', () => {
        expect(slugifyHeading('SPEC-1 — Matching is one-directional: the rule'))
            .toBe('spec-1--matching-is-one-directional-the-rule');
    });

    it('preserves existing hyphens and underscores', () => {
        expect(slugifyHeading('IMPL-V6 — payload_seed')).toBe('impl-v6--payload_seed');
    });
});

describe('resolveRelative', () => {
    it('resolves a sibling file', () => {
        expect(resolveRelative('docs/spec-general.md', 'spec-view.md')).toBe('docs/spec-view.md');
    });

    it('resolves a parent traversal', () => {
        expect(resolveRelative('docs/README.md', '../DOCS.md')).toBe('DOCS.md');
    });

    it('resolves an explicit current-directory prefix', () => {
        expect(resolveRelative('README.md', './docs/README.md')).toBe('docs/README.md');
    });

    it('resolves a descent from the repository root', () => {
        expect(resolveRelative('DOCS.md', 'docs/spec-view.md')).toBe('docs/spec-view.md');
    });
});

describe('isReferenceFile', () => {
    it('accepts library files but not the index or outside files', () => {
        expect(isReferenceFile('docs/spec-general.md')).toBe(true);
        expect(isReferenceFile('docs/README.md')).toBe(false);
        expect(isReferenceFile('DOCS.md')).toBe(false);
        expect(isReferenceFile('docs/plan/nested/migration.md')).toBe(false);
        expect(isReferenceFile('docs/history/migration.md')).toBe(false);
        expect(isReferenceFile('docs/harness/generation.md')).toBe(false);
    });
});

describe('isGuideFile', () => {
    it('accepts only files under the harness guide folder', () => {
        expect(isGuideFile('docs/harness/generation.md')).toBe(true);
        expect(isGuideFile('docs/harness/nested/detail.md')).toBe(true);
        expect(isGuideFile('docs/harness.md')).toBe(false);
        expect(isGuideFile('docs/plan/harness/generation.md')).toBe(false);
    });
});

describe('documentation roles', () => {
    it('distinguishes rules from plans and skill reference consumers', () => {
        expect(documentationRole('docs/spec-general.md')).toBe('reference');
        expect(documentationRole('docs/plan/nested/migration.md')).toBe('plan');
        expect(documentationRole('docs/history/migration.md')).toBe('history');
        expect(documentationRole('.agents/skills/review/references/example.md')).toBe('consumer');
        expect(documentationRole('docs/README.md')).toBe('consumer');
        expect(documentationRole('docs/harness/generation.md')).toBe('guide');
    });
});

describe('collectRuleDefinitions', () => {
    it('collects rule headings from reference files only', () => {
        const definitions = collectRuleDefinitions(new Map([
            ['docs/spec-general.md', '### SPEC-1 — A\n### SPEC-V2 — B\n'],
            ['docs/README.md', '### SPEC-9 — Not a definition\n'],
            ['DOCS.md', '### IMPL-G1 — Also not a definition\n'],
            ['docs/plan/nested/example.md', '### SPEC-8 — A citation, not a definition\n'],
            ['docs/history/example.md', '### SPEC-6 — Historical citation\n'],
            ['docs/harness/example.md', '### SPEC-5 — A guide heading, not a definition\n'],
            ['.agents/skills/review/references/example.md', '### SPEC-7 — Also a citation\n'],
        ]));
        expect([...definitions.keys()]).toEqual(['SPEC-1', 'SPEC-V2']);
    });

    it('records every file defining the same id', () => {
        const definitions = collectRuleDefinitions(new Map([
            ['docs/a.md', '### CHK-1 — A\n'],
            ['docs/b.md', '### CHK-1 — B\n'],
        ]));
        expect(definitions.get('CHK-1')).toEqual(['docs/a.md', 'docs/b.md']);
    });

    it('distinguishes TSPEC from SPEC ids', () => {
        const definitions = collectRuleDefinitions(new Map([
            ['docs/target-spec.md', '### TSPEC-1 — Export contract\n'],
        ]));
        expect([...definitions.keys()]).toEqual(['TSPEC-1']);
    });
});

describe('extractAuditSection', () => {
    it('returns null when the section is absent', () => {
        expect(extractAuditSection('# Title\n\nBody.\n')).toBeNull();
    });

    it('returns the trailing audit body', () => {
        expect(extractAuditSection('# T\n\n## Audit\n\n- [ ] SPEC-1\n')).toContain('SPEC-1');
    });

    it('stops at the next second-level heading', () => {
        const audit = extractAuditSection('## Audit\n\n- [ ] CHK-1\n\n## Appendix\n\n- [ ] CHK-2\n');
        expect(audit).toContain('CHK-1');
        expect(audit).not.toContain('CHK-2');
    });
});

describe('parseDocsSections', () => {
    it('parses numbered and suffixed section ids', () => {
        expect(parseDocsSections('## 1. A\n## 4. B\n## 4b. C\n### 9. Not top level\n'))
            .toEqual(new Set(['1', '4', '4b']));
    });

    it('ignores a numbered heading line inside a fenced code block', () => {
        expect(parseDocsSections('## 1. A\n```md\n## 7. Example\n```\n~~~\n## 8. Other\n~~~\n## 2. B\n'))
            .toEqual(new Set(['1', '2']));
    });
});

describe('docsSection', () => {
    const docs = '# T\n\n## 2. Concepts\n\nTwo.\n\n## 3. Scripts\n\nThree.\n\n### Nested\n\nStill three.\n\n## 3b. More\n\nOther.\n';

    it('returns the body up to the next second-level heading', () => {
        const body = docsSection(docs, '3');
        expect(body).toContain('Three.');
        expect(body).toContain('Still three.');
        expect(body).not.toContain('Other.');
        expect(body).not.toContain('Two.');
    });

    it('returns the rest of the document for the last section', () => {
        expect(docsSection(docs, '3b')).toBe('\n\nOther.\n');
    });

    it('does not confuse a section with one whose id only starts the same', () => {
        expect(docsSection('## 30. Thirty\n\nBody.\n', '3')).toBeNull();
        expect(docsSection('## 3b. Suffixed\n\nBody.\n', '3')).toBeNull();
    });

    it('returns null for an absent section', () => {
        expect(docsSection(docs, '9')).toBeNull();
    });

    it('ends at an unnumbered second-level heading', () => {
        expect(docsSection('## 3. Scripts\n\nThree.\n\n## Appendix\n\nOther.\n', '3')).toBe('\n\nThree.\n\n');
    });

    it('treats heading lines inside a fenced code block as content', () => {
        const fenced = '```md\n## 3. Example heading\n```\n\n## 3. Scripts\n\n`npm run a`\n\n```bash\n## not a heading\nnpm run b\n```\n\n`npm run c`\n\n## 4. Next\n';
        const body = docsSection(fenced, '3');
        expect(body).toContain('npm run a');
        expect(body).toContain('npm run b');
        expect(body).toContain('npm run c');
        expect(body).not.toContain('Next');
    });

    it('keeps the body intact for CRLF input', () => {
        expect(docsSection('## 3. Scripts\r\n\r\nThree.\r\n\r\n## 4. Next\r\n', '3')).toBe('\r\n\r\nThree.\r\n\r\n');
    });
});

describe('unlistedScripts', () => {
    it('reports the scripts the text does not name', () => {
        expect(unlistedScripts('Run `npm run check` and `npm run test:all`.', ['check', 'test:all', 'build']))
            .toEqual(['build']);
    });

    it('does not accept a longer script name as a mention', () => {
        const text = '| `npm run test:all` | `npm run check:docs` | `npm run generate:dataset:internal` |';
        expect(unlistedScripts(text, ['test', 'check', 'generate:dataset'])).toEqual(['test', 'check', 'generate:dataset']);
    });

    it('accepts a mention followed by arguments or sentence punctuation', () => {
        const text = '`npm run check -- --spec=ccss`, npm run build. (npm run dev) Then npm run test: it is fast.';
        expect(unlistedScripts(text, ['check', 'dev', 'build', 'test'])).toEqual([]);
    });

    it('requires the npm run form', () => {
        expect(unlistedScripts('The check and `test:all` commands.', ['check', 'test:all'])).toEqual(['check', 'test:all']);
        expect(unlistedScripts('Just run build, or pnpm run dev.', ['build', 'dev'])).toEqual(['build', 'dev']);
    });

    it('looks up a script name with unusual characters literally', () => {
        expect(unlistedScripts('`npm run build(prod)` and `npm run lint/fix`', ['build(prod)', 'lint/fix', 'lint', 'build']))
            .toEqual(['lint', 'build']);
        expect(unlistedScripts('`npm run build`', ['build(prod)'])).toEqual(['build(prod)']);
    });
});

describe('mentionedScripts', () => {
    it('lists each mentioned name once, in order of first mention', () => {
        expect(mentionedScripts('`npm run b` `npm run a:x` npm run b. `npm run generate:dataset:internal`'))
            .toEqual(['b', 'a:x', 'generate:dataset:internal']);
    });
});

describe('unknownScriptMentions', () => {
    it('reports mentions of scripts that are not defined', () => {
        expect(unknownScriptMentions('`npm run check` `npm run gone` `npm run test:vqa`', ['check', 'test']))
            .toEqual(['gone', 'test:vqa']);
    });

    it('does not report the start of a script name with unusual characters', () => {
        expect(unknownScriptMentions('`npm run build(prod)` `npm run test:all(x)`', ['build(prod)'])).toEqual([]);
    });
});

describe('linkedPaths', () => {
    it('resolves local link targets and drops anchors, in-page links and URLs', () => {
        const content = '[a](harness/a.md#x) [b](../DOCS.md) [c](#local) [d](https://example.com/harness/d.md) [e](//cdn/e.md)';
        expect(linkedPaths('docs/README.md', content)).toEqual(new Set(['docs/harness/a.md', 'DOCS.md']));
    });
});

describe('validateDocs', () => {
    it('accepts a routed harness guide without an Audit section and counts it', () => {
        const result = validateDocs(buildInput({
            'docs/README.md': `${CLEAN_INDEX}- [generation](harness/generation.md)\n`,
            'docs/harness/generation.md': '# Generation\n### SPEC-1 mentioned, not defined\nSee SPEC-1.\n',
        }));
        expect(result.errors).toEqual([]);
        expect(result.warnings).toEqual([]);
        expect(result.stats.guideFiles).toBe(1);
        expect(result.stats.referenceFiles).toBe(1);
        expect(result.stats.rulesDefined).toBe(1);
    });

    it('rejects a harness guide that the index does not route to', () => {
        const result = validateDocs(buildInput({'docs/harness/generation.md': '# Generation\n'}));
        expect(result.errors).toEqual([
            'docs/harness/generation.md: not routed from docs/README.md. A harness guide is read only when the index links it and routes a task to it.',
        ]);
    });

    it('does not accept a mention, a same-named file elsewhere or another guide as the link to a guide', () => {
        const result = validateDocs(buildInput({
            'docs/README.md': `${CLEAN_INDEX}Load \`harness/generation.md\`. <!-- harness/generation.md -->\n`
                + '- [old](history/harness/generation.md)\n- [other](harness/regeneration.md)\n',
            'docs/harness/generation.md': '# Generation\n',
            'docs/harness/regeneration.md': '# Regeneration\n',
            'docs/history/harness/generation.md': '# Old\n',
        }));
        expect(result.errors).toEqual([expect.stringContaining('docs/harness/generation.md: not routed from docs/README.md')]);
    });

    it('accepts a guide link that carries an anchor', () => {
        const result = validateDocs(buildInput({
            'docs/README.md': `${CLEAN_INDEX}- [generation](harness/generation.md#generation)\n`,
            'docs/harness/generation.md': '# Generation\n',
        }));
        expect(result.errors).toEqual([]);
    });

    it('rejects a routing table entry that names a guide which does not exist', () => {
        const result = validateDocs(buildInput({
            'docs/README.md': `${CLEAN_INDEX}| Changing generation | \`harness/gone.md\` + \`spec-general.md\` + \`checklist.md\` |\n`,
        }));
        expect(result.errors).toEqual(['docs/README.md: routes a task to "harness/gone.md", which does not exist.']);
    });

    it('does not check guide routing without an index', () => {
        const result = validateDocs(buildInput({
            'docs/README.md': null,
            'docs/harness/generation.md': '# Generation\n',
        }));
        expect(result.errors).toEqual([]);
    });

    it('checks links and rule citations in a harness guide', () => {
        const result = validateDocs(buildInput({
            'docs/README.md': `${CLEAN_INDEX}- [generation](harness/generation.md)\n`,
            'docs/harness/generation.md': '# Generation\nSee SPEC-999 and [core](../../DOCS.md#missing).\n',
        }));
        expect(result.errors).toHaveLength(2);
        expect(result.errors).toContainEqual(expect.stringContaining('cites rule SPEC-999'));
        expect(result.errors).toContainEqual(expect.stringContaining('unknown anchor "#missing" in DOCS.md'));
    });

    it('requires section 3 of DOCS.md to list every npm script', () => {
        const docs = `${CLEAN_DOCS}\n## 3. Script Reference\n\n| \`npm run check\` | checks |\n\n## 4. Other\n\nRun \`npm run build\`.\n`;
        const result = validateDocs({...buildInput({'DOCS.md': docs}), scripts: ['check', 'build', 'test']});
        expect(result.errors).toEqual([
            'DOCS.md: § 3 does not list the npm script "build". Add a row with "npm run build".',
            'DOCS.md: § 3 does not list the npm script "test". Add a row with "npm run test".',
        ]);
    });

    it('accepts a command table that lists every npm script', () => {
        const docs = `${CLEAN_DOCS}\n## 3. Script Reference\n\n\`npm run check\` \`npm run build\`\n`;
        expect(validateDocs({...buildInput({'DOCS.md': docs}), scripts: ['check', 'build']}).errors).toEqual([]);
    });

    it('reports a missing command table section once', () => {
        const result = validateDocs({...buildInput(), scripts: ['check', 'build']});
        expect(result.errors).toEqual(['DOCS.md: has no section 3 to hold the command table.']);
    });

    it('skips the command table check without a script list, with an empty one or without DOCS.md', () => {
        expect(validateDocs(buildInput()).errors).toEqual([]);
        expect(validateDocs({...buildInput(), scripts: []}).errors).toEqual([]);
        expect(validateDocs({...buildInput({'DOCS.md': null}), scripts: ['check']}).errors).toEqual([]);
    });

    it('rejects a command table row for a script that package.json does not define', () => {
        const docs = `${CLEAN_DOCS}\n## 3. Script Reference\n\n| \`npm run check\` | checks |\n| \`npm run gone\` | removed |\n\n## 4. Other\n\n\`npm run elsewhere\`\n`;
        const result = validateDocs({...buildInput({'DOCS.md': docs}), scripts: ['check']});
        expect(result.errors).toEqual([
            'DOCS.md: § 3 names the npm script "gone", which package.json does not define. Remove or correct the row.',
        ]);
    });

    it('reads the command table past a heading line inside a code block', () => {
        const docs = `${CLEAN_DOCS}\n## 3. Script Reference\n\n\`\`\`bash\n## comment\n\`\`\`\n\n\`npm run check\`\n`;
        expect(validateDocs({...buildInput({'DOCS.md': docs}), scripts: ['check']}).errors).toEqual([]);
    });

    it('checks nested plans and skill references without requiring Audit sections', () => {
        const result = validateDocs(buildInput({
            'docs/plan/nested/migration.md': '# Migration\n### SPEC-1 — Apply matching\n[guide](../../../.agents/skills/review/references/guide.md#steps)\n',
            '.agents/skills/review/references/guide.md': '# Guide\n## Steps\n[plan](../../../../docs/plan/nested/migration.md#migration)\nSee SPEC-1.\n',
            'docs/history/migration.md': '# Completed migration\n### SPEC-1 — Applied matching\n[plan](../plan/nested/migration.md#migration)\n',
        }));
        expect(result.errors).toEqual([]);
        expect(result.warnings).toEqual([]);
        expect(result.stats.referenceFiles).toBe(1);
        expect(result.stats.rulesDefined).toBe(1);
    });

    it.each(['docs/plan/nested/migration.md', 'docs/history/migration.md', '.agents/skills/review/references/guide.md'])(
        'rejects unresolved citations, links and anchors in %s', path => {
            const result = validateDocs(buildInput({
                [path]: '# Example\nSee SPEC-999 and [missing](missing.md) and [anchor](#missing).\n',
            }));
            expect(result.errors).toHaveLength(3);
            expect(result.errors).toContainEqual(expect.stringContaining('cites rule SPEC-999'));
            expect(result.errors).toContainEqual(expect.stringContaining('link target "missing.md"'));
            expect(result.errors).toContainEqual(expect.stringContaining('unknown anchor "#missing"'));
        }
    );

    it('checks nested plain documentation paths without importing a plan as a rule source', () => {
        const result = validateDocs(buildInput({
            'docs/plan/current.md': '### SPEC-999 — Unrecognized rule\nSee docs/plan/nested/missing.md.\n',
        }));
        expect(result.errors).toHaveLength(2);
        expect(result.errors).toContainEqual(expect.stringContaining('cites rule SPEC-999'));
        expect(result.errors).toContainEqual(expect.stringContaining('docs/plan/nested/missing.md'));
    });

    it('reports no errors for a well-wired documentation set', () => {
        const result = validateDocs(buildInput());
        expect(result.errors).toEqual([]);
        expect(result.warnings).toEqual([]);
    });

    it('reports accurate statistics', () => {
        const result = validateDocs(buildInput());
        expect(result.stats).toEqual({
            referenceFiles: 1,
            guideFiles: 0,
            filesScanned: 3,
            rulesDefined: 1,
            rulesCited: 1,
        });
    });

    it('rejects a rule id defined in two files', () => {
        const result = validateDocs(buildInput({
            'docs/spec-view.md': '### SPEC-1 — Duplicate\n\n## Audit\n\n- [ ] SPEC-1\n',
            'docs/README.md': `${CLEAN_INDEX}- [spec-view.md](spec-view.md)\n`,
        }));
        expect(result.errors).toContainEqual(expect.stringContaining('defined in multiple files'));
    });

    it('rejects a citation of an undefined rule', () => {
        const result = validateDocs(buildInput({
            'DOCS.md': `${CLEAN_DOCS}\nAlso see \`IMPL-G9\`.\n`,
        }));
        expect(result.errors).toContainEqual(expect.stringContaining('cites rule IMPL-G9'));
    });

    it('rejects a reference to a missing library file', () => {
        const result = validateDocs(buildInput({
            'DOCS.md': `${CLEAN_DOCS}\nSee docs/checklist-view.md for more.\n`,
        }));
        expect(result.errors).toContainEqual(expect.stringContaining('docs/checklist-view.md'));
    });

    it('rejects a link whose target does not exist', () => {
        const result = validateDocs(buildInput({
            'docs/spec-general.md': `${CLEAN_REFERENCE}\n[gone](spec-gone.md)\n`,
        }));
        expect(result.errors).toContainEqual(expect.stringContaining('does not exist'));
    });

    it('accepts a link to a file that exists outside the scanned set', () => {
        const input = buildInput({
            'docs/spec-general.md': `${CLEAN_REFERENCE}\n[resolvers](../src/lib/resolvers.ts)\n`,
        });
        const result = validateDocs({ ...input, exists: path => path === 'src/lib/resolvers.ts' });
        expect(result.errors).toEqual([]);
    });

    it('rejects a link to an unknown anchor in another file', () => {
        const result = validateDocs(buildInput({
            'DOCS.md': `${CLEAN_DOCS}\n[rule](docs/spec-general.md#spec-99--nope)\n`,
        }));
        expect(result.errors).toContainEqual(expect.stringContaining('unknown anchor "#spec-99--nope"'));
    });

    it('accepts a link to a valid anchor in another file', () => {
        const result = validateDocs(buildInput({
            'DOCS.md': `${CLEAN_DOCS}\n[rule](docs/spec-general.md#spec-1--matching-is-one-directional)\n`,
        }));
        expect(result.errors).toEqual([]);
    });

    it('rejects a same-file anchor that matches no heading', () => {
        const result = validateDocs(buildInput({
            'docs/spec-general.md': `${CLEAN_REFERENCE}\n[jump](#nowhere)\n`,
        }));
        expect(result.errors).toContainEqual(expect.stringContaining('unknown anchor "#nowhere"'));
    });

    it('rejects a reference to a DOCS.md section that no longer exists', () => {
        const result = validateDocs(buildInput({
            '.agents/skills/review-gen/SKILL.md': 'Audit against `DOCS.md § 4b` rules.\n',
        }));
        expect(result.errors).toContainEqual(expect.stringContaining('DOCS.md § 4b'));
    });

    it('accepts a reference to a DOCS.md section that exists', () => {
        const result = validateDocs(buildInput({
            '.agents/skills/review-gen/SKILL.md': 'See `DOCS.md § 1` for architecture.\n',
        }));
        expect(result.errors).toEqual([]);
    });

    it('rejects a reference file without an Audit section', () => {
        const result = validateDocs(buildInput({
            'docs/spec-general.md': '# Spec Rules\n\n### SPEC-1 — A rule\n\nBody.\n',
        }));
        expect(result.errors).toContainEqual(expect.stringContaining('has no "## Audit" section'));
    });

    it('warns when a defined rule is missing from its Audit section', () => {
        const result = validateDocs(buildInput({
            'docs/spec-general.md': [
                '# Spec Rules — General',
                '',
                '### SPEC-1 — Matching is one-directional',
                '',
                '### SPEC-2 — Unaudited',
                '',
                '## Audit',
                '',
                '- [ ] **SPEC-1** — capabilities are equal or more specific.',
            ].join('\n'),
        }));
        expect(result.warnings).toContainEqual(expect.stringContaining('SPEC-2'));
        expect(result.errors).toEqual([]);
    });

    it('does not confuse a rule id with a longer id sharing its prefix', () => {
        const result = validateDocs(buildInput({
            'docs/spec-general.md': '### SPEC-1 — A\n### SPEC-11 — B\n\n## Audit\n\n- [ ] SPEC-11 only\n',
        }));
        expect(result.warnings).toContainEqual(expect.stringContaining('SPEC-1'));
    });

    it('warns when a reference file is not linked from the index', () => {
        const result = validateDocs(buildInput({
            'docs/spec-view.md': '### SPEC-V1 — A rule\n\n## Audit\n\n- [ ] SPEC-V1\n',
        }));
        expect(result.warnings).toContainEqual(expect.stringContaining('not linked from docs/README.md'));
    });

    it('warns about machine-specific absolute file links', () => {
        const result = validateDocs(buildInput({
            'DOCS.md': `${CLEAN_DOCS}\n[types](file:///c:/Users/someone/repo/src/types/problems.ts)\n`,
        }));
        expect(result.warnings).toContainEqual(expect.stringContaining('machine-specific absolute link'));
        expect(result.errors).toEqual([]);
    });

    it('ignores external http links', () => {
        const result = validateDocs(buildInput({
            'DOCS.md': `${CLEAN_DOCS}\n[ontology](https://github.com/christian-bick/edugraph-ontology)\n`,
        }));
        expect(result.errors).toEqual([]);
        expect(result.warnings).toEqual([]);
    });

    const externalUrl = 'https://github.com/christian-bick/edugraph-ontology/blob/main/docs/content-evidence.md';

    it.each([
        `[evidence](${externalUrl}#SPEC-999)`,
        `[evidence][ontology]\n[ontology]: ${externalUrl}#SPEC-999`,
        `<${externalUrl}#SPEC-999>`,
        externalUrl,
        `[evidence](${externalUrl.replace('https:', '')})`,
    ])('does not interpret an external URL as a local file or rule: %s', reference => {
        const exists = vi.fn(() => false);
        const result = validateDocs({
            ...buildInput({ 'DOCS.md': `${CLEAN_DOCS}\n${reference}\n` }),
            exists,
        });
        expect(result.errors).toEqual([]);
        expect(result.warnings).toEqual([]);
        expect(exists).not.toHaveBeenCalled();
    });

    it('still checks local paths and rule citations beside an external URL', () => {
        const result = validateDocs(buildInput({
            'DOCS.md': `${CLEAN_DOCS}\n[evidence](${externalUrl}) and docs/missing.md and SPEC-999.\n`,
        }));
        expect(result.errors).toHaveLength(2);
        expect(result.errors).toContainEqual(expect.stringContaining('docs/missing.md'));
        expect(result.errors).toContainEqual(expect.stringContaining('cites rule SPEC-999'));
    });

    it('tolerates a documentation set with no index', () => {
        const result = validateDocs(buildInput({ 'docs/README.md': null }));
        expect(result.errors).toEqual([]);
        expect(result.warnings).toEqual([]);
    });
});

describe('validateExternalDocuments', () => {
    const url = 'https://github.com/christian-bick/edugraph-ontology/blob/v0.25.0/docs/content-evidence.md';
    const rawUrl = 'https://raw.githubusercontent.com/christian-bick/edugraph-ontology/v0.25.0/docs/content-evidence.md';
    const files = (text: string) => new Map([['DOCS.md', text]]);

    afterEach(() => vi.unstubAllGlobals());

    it('fetches the linked GitHub revision as raw Markdown and checks its heading', async () => {
        const fetchDocument = vi.fn<typeof fetch>().mockResolvedValue(new Response('## Evidence\n'));
        vi.stubGlobal('fetch', fetchDocument);
        expect(await validateExternalDocuments(files(`[evidence](${url}#evidence)`))).toEqual([]);
        expect(fetchDocument).toHaveBeenCalledExactlyOnceWith(rawUrl, { signal: expect.any(AbortSignal) });
    });

    it('fetches each document only once across files, URL forms, and anchors without following its links', async () => {
        const fetchDocument = vi.fn<typeof fetch>().mockResolvedValue(new Response(
            '# Evidence\n## Detail\n### SPEC-999 — Foreign rule\n[unvisited](https://example.com/docs/other.md)\n'
        ));
        const input = files(`[evidence](${url}#%65vidence) [detail](${rawUrl}#detail)`);
        input.set('README.md', `<${url}> [rule](${url}#spec-999--foreign-rule)`);
        expect(await validateExternalDocuments(input, fetchDocument)).toEqual([]);
        expect(fetchDocument).toHaveBeenCalledOnce();
    });

    it.each([404, 403, 503])('warns instead of rejecting when the server returns HTTP %s', async status => {
        const fetchDocument = vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status }));
        expect(await validateExternalDocuments(files(`[evidence](${url})`), fetchDocument))
            .toEqual([expect.stringContaining(`HTTP ${status}`)]);
    });

    it.each([new Error('network unavailable'), new DOMException('timed out', 'TimeoutError'), 'fetch rejected'])(
        'warns instead of rejecting on a fetch failure: %s', async error => {
            const fetchDocument = vi.fn<typeof fetch>().mockRejectedValue(error);
            const warnings = await validateExternalDocuments(files(`[evidence](${url})`), fetchDocument);
            expect(warnings).toEqual([expect.stringContaining('Could not check external document')]);
        }
    );

    it('bounds the request with a five-second timeout', async () => {
        const timeout = vi.spyOn(AbortSignal, 'timeout');
        try {
            const fetchDocument = vi.fn<typeof fetch>().mockResolvedValue(new Response('# Evidence\n'));
            await validateExternalDocuments(files(url), fetchDocument);
            expect(timeout).toHaveBeenCalledWith(5_000);
        } finally {
            timeout.mockRestore();
        }
    });

    it('warns for a missing remote heading but keeps a local broken link as an error', async () => {
        const input = buildInput({ 'DOCS.md': `${CLEAN_DOCS}\n[evidence](${url}#missing) [local](missing.md)\n` });
        const fetchDocument = vi.fn<typeof fetch>().mockResolvedValue(new Response('# Evidence\n'));
        expect(await validateExternalDocuments(input.files, fetchDocument))
            .toEqual([expect.stringContaining('unknown anchor "#missing"')]);
        expect(validateDocs(input).errors).toEqual([expect.stringContaining('link target "missing.md" does not exist')]);
    });

    it('does not mistake an HTML login or error page for the document', async () => {
        const fetchDocument = vi.fn<typeof fetch>().mockResolvedValue(new Response('<html>Login</html>', {
            headers: { 'content-type': 'text/html' },
        }));
        expect(await validateExternalDocuments(files(url), fetchDocument))
            .toEqual([expect.stringContaining('received HTML instead of Markdown')]);
    });

    it('warns on a body-read failure and continues checking other documents', async () => {
        const failedResponse = new Response('');
        vi.spyOn(failedResponse, 'text').mockRejectedValue(new Error('body interrupted'));
        const fetchDocument = vi.fn<typeof fetch>()
            .mockResolvedValueOnce(failedResponse)
            .mockResolvedValueOnce(new Response('# Other\n'));
        expect(await validateExternalDocuments(files(`${url}\nhttps://example.com/docs/other.md#other`), fetchDocument))
            .toEqual([expect.stringContaining('body interrupted')]);
        expect(fetchDocument).toHaveBeenCalledTimes(2);
    });

    it('recognizes reference links and protocol-relative Markdown URLs', async () => {
        const fetchDocument = vi.fn<typeof fetch>().mockResolvedValue(new Response('# Evidence\n'));
        expect(await validateExternalDocuments(files(
            '[evidence][ref]\n[ref]: //example.com/docs/evidence.md#evidence'
        ), fetchDocument)).toEqual([]);
        expect(fetchDocument).toHaveBeenCalledExactlyOnceWith('https://example.com/docs/evidence.md', expect.anything());
    });

    it('ignores local paths, non-HTTP schemes, and non-Markdown URLs', async () => {
        const fetchDocument = vi.fn<typeof fetch>();
        const content = '[local](docs/local.md) [file](file:///docs/local.md) [web](https://example.com/docs)';
        expect(await validateExternalDocuments(files(content), fetchDocument)).toEqual([]);
        expect(fetchDocument).not.toHaveBeenCalled();
    });

    it.each(['https://example.com:invalid/docs/file.md', `${url}#%ZZ`])('warns on a malformed reference: %s', async target => {
        const fetchDocument = vi.fn<typeof fetch>();
        expect(await validateExternalDocuments(files(target), fetchDocument))
            .toEqual([expect.stringContaining('Invalid external document URL')]);
        expect(fetchDocument).not.toHaveBeenCalled();
    });
});
