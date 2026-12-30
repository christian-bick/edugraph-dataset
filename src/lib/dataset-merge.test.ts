import { describe, expect, it } from 'vitest';
import {exerciseKey, rowTaskFingerprint, toPublishedMetadataRow, type MetadataRow} from './dataset-merge.ts';

function row(overrides: Partial<MetadataRow> = {}): MetadataRow {
    return {
        file_name: 'img.png',
        sample_key: 'k',
        spec: 'ccss',
        target_id: 'K.CC.B.5-how-many~aaaa',
        generator: 'counting-basic',
        view: 'counting-objects-simple',
        mode: 'question',
        instance: 0,
        content_fingerprint: 'fp-1',
        task_fingerprint: overrides.task_fingerprint ?? overrides.content_fingerprint ?? 'fp-1',
        ...overrides,
    };
}

describe('exerciseKey', () => {
    it('ignores the mode so both modes share one key', () => {
        expect(exerciseKey(row({ mode: 'question' }))).toBe(exerciseKey(row({ mode: 'solution' })));
    });

    it('separates different targets, generators, views and instances', () => {
        const base = exerciseKey(row());
        expect(exerciseKey(row({ target_id: 'other' }))).not.toBe(base);
        expect(exerciseKey(row({ generator: 'other' }))).not.toBe(base);
        expect(exerciseKey(row({ view: 'other' }))).not.toBe(base);
        expect(exerciseKey(row({ instance: 1 }))).not.toBe(base);
    });
});

describe('rowTaskFingerprint', () => {
    it('uses the rendered task identity even when two rows have the same mathematical payload', () => {
        expect(rowTaskFingerprint(row({task_fingerprint: 'rendered'}))).toBe('rendered');
    });
});

describe('toPublishedMetadataRow', () => {
    it('keeps only the public training fields and derives the solution flag', () => {
        expect(toPublishedMetadataRow(row({
            resolved_areas: ['http://edugraph.io/edu/NumberNotation'],
            mode: 'solution',
            labels: ['Addition', 'ArabicNumerals'],
            parameters: { answer: 4 },
        }))).toEqual({
            file_name: 'img.png',
            labels: ['Addition', 'ArabicNumerals'],
            solution: true,
        });
    });

    it.each([
        ['FractionNumbers', 'ProperFractions'],
        ['ProperFractions', 'ProperFractions'],
        ['ThreeOperands', 'Addition'],
        ['http://edugraph.io/edu/FractionNumbers', 'http://edugraph.io/edu/ProperFractions'],
    ])('rejects a noncanonical stored set without repairing it: %s', (...labels) => {
        const before = [...labels];
        expect(() => toPublishedMetadataRow(row({labels}))).toThrow(/noncanonical annotations/);
        expect(labels).toEqual(before);
    });

    it('rejects operational rows that cannot form valid public metadata', () => {
        expect(() => toPublishedMetadataRow(row({ labels: undefined }))).toThrow(/without string labels/);
        expect(() => toPublishedMetadataRow(row({ mode: 'preview', labels: [] }))).toThrow(/unknown mode/);
    });
});
