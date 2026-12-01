import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {createHash} from 'node:crypto';
import { existsSync, rmSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
import { resolve } from 'path';
import {
    computeChecklistHash,
    computeLabelContextHash,
    computeValidationContextHash,
    computeImageSha256,
    computeValidationCacheKey,
    createVqaValidationContextResolver,
    buildVqaValidationContext,
    pruneObsoleteVqaCacheFiles,
    resolveVqaLabelDefinitions,
    VqaCacheManager,
    VqaCacheEntry
} from './vqa-cache.ts';
import {createWorkCounters} from './work-counters.ts';

const TEST_CACHE_DIR = resolve(__dirname, '../../temp/test-vqa-cache');

function makeEntry(overrides: Partial<VqaCacheEntry>): VqaCacheEntry {
    return {
        validation_cache_key: 'val_key',
        sample_key: 'test-target-0#test-module#test-view#train#question#inst:0',
        target_id: 'test-target-0',
        generator: 'test-module',
        view: 'test-view',
        mode: 'question',
        instance: 0,
        attempt: 1,
        seed: 12345,
        file_name: 'test/sample.png',
        image_sha256: 'img',
        checklist_hash: 'check',
        label_context_hash: 'labels',
        validation_context_hash: 'context',
        validation_policy_hash: contextPolicyHash(),
        validated_at: '2026-07-22T00:00:00Z',
        evaluation: { pass: true, reasoning: '', label_checks: [] },
        ...overrides
    };
}

describe('VQA Cache Module', () => {
    beforeEach(() => {
        if (existsSync(TEST_CACHE_DIR)) {
            rmSync(TEST_CACHE_DIR, { recursive: true, force: true });
        }
        mkdirSync(TEST_CACHE_DIR, { recursive: true });
    });

    afterEach(() => {
        if (existsSync(TEST_CACHE_DIR)) {
            rmSync(TEST_CACHE_DIR, { recursive: true, force: true });
        }
    });

    it('should compute deterministic validation cache keys', () => {
        const fileA = resolve(TEST_CACHE_DIR, 'a.md');
        const fileB = resolve(TEST_CACHE_DIR, 'b.md');
        writeFileSync(fileA, '# Checklist A\n- check 1');
        writeFileSync(fileB, '# Checklist B\n- check 2');

        const checklistHash = computeChecklistHash([fileA, fileB]);
        expect(checklistHash.length).toBe(16);

        const imgBuffer = Buffer.from('fake-png-bytes');
        const imgHash = computeImageSha256(imgBuffer);
        expect(imgHash.length).toBe(64);

        const labelDefinitions = resolveVqaLabelDefinitions(['NumbersWithZero']);
        const labelContextHash = computeLabelContextHash(labelDefinitions);
        const validationContextHash = computeValidationContextHash(checklistHash, labelContextHash);
        const valKey = computeValidationCacheKey(imgHash, validationContextHash);
        expect(valKey.length).toBe(64);
        expect(computeValidationCacheKey(imgHash, validationContextHash)).toBe(valKey);
        expect(valKey).toBe(
            createHash('sha256')
                .update(`${imgHash}:${validationContextHash}:${contextPolicyHash()}`)
                .digest('hex')
        );
        expect(computeValidationCacheKey(imgHash, validationContextHash, 'changed-policy'))
            .not.toBe(valKey);

        const context = buildVqaValidationContext(imgHash, [fileA, fileB], ['NumbersWithZero']);
        expect(context.validationCacheKey).toBe(valKey);
        expect(context.validationPolicyHash).toHaveLength(64);
        expect(context.labelDefinitions).toEqual([{
            iri: 'http://edugraph.io/edu/NumbersWithZero',
            label: 'NumbersWithZero',
            definition: 'Involves Numbers With Zero: Numeric contexts containing zero as an involved numerical value. A zero-valued operand or result. A zero digit within the numeral 10 does not by itself establish a zero-valued quantity.'
        }]);
    });

    it('keeps canonical LF identities across file and supplied-content CRLF contexts', () => {
        const paths = [resolve(TEST_CACHE_DIR, 'global.md'), resolve(TEST_CACHE_DIR, 'view.md')];
        const contents = ['## Global rules\n\n- Work.  \n', '- **Identity:** Required task.\n- **Modes:** Shown work.\n'];
        const labels = ['NumbersWithZero'];
        paths.forEach((path, index) => writeFileSync(path, contents[index]));
        const canonical = buildVqaValidationContext('same-image', paths, labels);
        const legacyLfHash = createHash('sha256');
        contents.forEach(content => legacyLfHash.update(content).update('\n---\n'));
        expect(canonical.checklistHash).toBe(legacyLfHash.digest('hex').slice(0, 16));
        expect(createVqaValidationContextResolver().resolve('same-image', paths, labels)).toEqual(canonical);

        const crlfContents = contents.map(content => content.replace(/\n/g, '\r\n'));
        paths.forEach((path, index) => writeFileSync(path, crlfContents[index]));
        expect(buildVqaValidationContext('same-image', paths, labels)).toEqual(canonical);
        expect(createVqaValidationContextResolver().resolve('same-image', paths, labels)).toEqual(canonical);
        // Preloaded checklists take a separate resolver path and must obey the same contract.
        expect(createVqaValidationContextResolver().resolve('same-image', paths, labels, crlfContents))
            .toEqual(canonical);

        writeFileSync(paths[1], crlfContents[1].replace('Required task.', 'Different task.'));
        expect(buildVqaValidationContext('same-image', paths, labels).validationCacheKey)
            .not.toBe(canonical.validationCacheKey);
        const changedContents = [contents[0], contents[1].replace('Required task.', 'Different task.')];
        expect(createVqaValidationContextResolver().resolve('same-image', paths, labels, changedContents)
            .validationCacheKey).not.toBe(canonical.validationCacheKey);
        writeFileSync(paths[1], contents[1].replace('Required task.', 'Required  task.'));
        expect(buildVqaValidationContext('same-image', paths, labels).validationCacheKey)
            .not.toBe(canonical.validationCacheKey);
    });

    it('should normalize, deduplicate, and sort label definitions', () => {
        const definitions = resolveVqaLabelDefinitions([
            'NumbersWithoutZero',
            'http://edugraph.io/edu/NumbersWithZero',
            'NumbersWithoutZero'
        ]);

        expect(definitions.map(item => item.label)).toEqual(['NumbersWithoutZero', 'NumbersWithZero']);
        expect(definitions[0].definition).toContain('Involves Numbers Without Zero: Numeric contexts in which zero does not occur as an involved numerical value.');
    });

    it('should reject ontology labels without definitions', () => {
        expect(() => resolveVqaLabelDefinitions(['NotAnOntologyLabel']))
            .toThrow('Unknown descriptor: http://edugraph.io/edu/NotAnOntologyLabel');
    });

    it('should invalidate the context when labels or definitions change', () => {
        const withZero = resolveVqaLabelDefinitions(['NumbersWithZero']);
        const withoutZero = resolveVqaLabelDefinitions(['NumbersWithoutZero']);

        expect(computeLabelContextHash(withZero)).not.toBe(computeLabelContextHash(withoutZero));
        expect(computeLabelContextHash(withZero)).not.toBe(computeLabelContextHash([
            { ...withZero[0], definition: 'Changed definition.' }
        ]));
    });

    it('should resolve repeated checklist and label contexts once per operation', () => {
        const fileA = resolve(TEST_CACHE_DIR, 'a.md');
        const fileB = resolve(TEST_CACHE_DIR, 'b.md');
        writeFileSync(fileA, '# Global checklist');
        writeFileSync(fileB, '# View checklist');
        const counters = createWorkCounters();
        const resolver = createVqaValidationContextResolver(counters);

        const contexts = Array.from({length: 64}, (_, index) =>
            resolver.resolve(`image-${index}`, [fileA, fileB], ['NumbersWithZero']));

        expect(new Set(contexts.map(context => context.validationContextHash)).size).toBe(1);
        expect(new Set(contexts.map(context => context.validationCacheKey)).size).toBe(64);
        expect(counters.get('vqa.checklist_file_reads')).toBe(2);
        expect(counters.get('vqa.checklist_contexts')).toBe(1);
        expect(counters.get('vqa.label_contexts')).toBe(1);
        expect(counters.get('vqa.validation_contexts')).toBe(1);
    });

    it('should store and load VqaCacheEntries in dataset-partitioned folder', () => {
        const manager = new VqaCacheManager(TEST_CACHE_DIR, 'dataset-test', 'test-module');
        expect(manager.size).toBe(0);

        const entry1 = makeEntry({
            validation_cache_key: 'b_val_key',
            file_name: 'test/sample2.png',
            evaluation: { pass: true, reasoning: 'Sample 2 passed', label_checks: [] }
        });
        const entry2 = makeEntry({
            validation_cache_key: 'a_val_key',
            file_name: 'test/sample1.png',
            evaluation: { pass: false, reasoning: 'Sample 1 failed', label_checks: [] }
        });

        manager.set(entry1);
        manager.set(entry2);
        expect(manager.size).toBe(2);
        manager.save();

        const savedFile = resolve(TEST_CACHE_DIR, 'dataset-test', 'test-module.jsonl');
        expect(existsSync(savedFile)).toBe(true);

        const lines = readFileSync(savedFile, 'utf-8').trim().split('\n');
        expect(lines.length).toBe(2);

        // Test reloading in a new manager
        const manager2 = new VqaCacheManager(TEST_CACHE_DIR, 'dataset-test', 'test-module');
        expect(manager2.size).toBe(2);
        expect(manager2.get('a_val_key')?.evaluation.reasoning).toBe('Sample 1 failed');
        expect(manager2.get('a_val_key')?.sample_key).toBe(entry2.sample_key);
        expect(manager2.get('a_val_key')?.attempt).toBe(1);
    });

    it('should count one physical cache read for one manager', () => {
        const writer = new VqaCacheManager(TEST_CACHE_DIR, 'dataset-test', 'test-module');
        writer.set(makeEntry({validation_cache_key: 'one'}));
        writer.set(makeEntry({validation_cache_key: 'two'}));

        const counters = createWorkCounters();
        const reader = new VqaCacheManager(
            TEST_CACHE_DIR,
            'dataset-test',
            'test-module',
            counters
        );

        expect(reader.size).toBe(2);
        expect(counters.get('vqa.cache_file_reads')).toBe(1);
        expect(counters.get('vqa.cache_entries_parsed')).toBe(2);
        expect(counters.get('vqa.cache_bytes_read')).toBeGreaterThan(0);
    });

    it('should append immediately to disk on set() call for crash resilience', () => {
        const manager = new VqaCacheManager(TEST_CACHE_DIR, 'dataset-test', 'crash-test');

        const entry = makeEntry({
            validation_cache_key: 'crash_val_key',
            file_name: 'test/crash.png'
        });

        // Call set() without explicit save()
        manager.set(entry);

        const savedFile = resolve(TEST_CACHE_DIR, 'dataset-test', 'crash-test.jsonl');
        expect(existsSync(savedFile)).toBe(true);

        const content = readFileSync(savedFile, 'utf-8');
        expect(content).toContain('crash_val_key');

        // New instance immediately sees crash_val_key from disk
        const manager2 = new VqaCacheManager(TEST_CACHE_DIR, 'dataset-test', 'crash-test');
        expect(manager2.get('crash_val_key')).toBeDefined();
    });

    it('should automatically prune stale keys not in active set', () => {
        const manager = new VqaCacheManager(TEST_CACHE_DIR, 'dataset-test', 'test-module');

        manager.set(makeEntry({ validation_cache_key: 'active_val_key', file_name: 'test/sample1.png' }));
        manager.set(makeEntry({ validation_cache_key: 'stale_val_key', file_name: 'test/sample2.png' }));
        manager.save();

        const activeKeys = new Set(['active_val_key']);
        const pruned = manager.prune(activeKeys);

        expect(pruned).toBe(1);
        expect(manager.size).toBe(1);
        expect(manager.get('active_val_key')).toBeDefined();
        expect(manager.get('stale_val_key')).toBeUndefined();
    });

    it('should remove cache files for modules absent from a complete dataset', () => {
        const datasetCacheDir = resolve(TEST_CACHE_DIR, 'dataset-test');
        mkdirSync(datasetCacheDir, { recursive: true });
        writeFileSync(resolve(datasetCacheDir, 'active.jsonl'), '');
        writeFileSync(resolve(datasetCacheDir, 'obsolete.jsonl'), '');

        expect(pruneObsoleteVqaCacheFiles(datasetCacheDir, new Set(['active']))).toEqual(['obsolete']);
        expect(existsSync(resolve(datasetCacheDir, 'active.jsonl'))).toBe(true);
        expect(existsSync(resolve(datasetCacheDir, 'obsolete.jsonl'))).toBe(false);
    });
});

function contextPolicyHash(): string {
    return buildVqaValidationContext(
        computeImageSha256(Buffer.from('fake-png-bytes')),
        [],
        []
    ).validationPolicyHash;
}
