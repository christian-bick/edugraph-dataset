import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {describe, expect, it} from 'vitest';
import {
    SourceContentIndex,
    digestContent,
    digestFile,
    radixSortUtf8
} from './content-identity.ts';

describe('content identity', () => {
    it('digests exact bytes', () => {
        expect(digestContent('abc')).toEqual({
            sha256: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
            bytes: 3
        });
    });

    it('uses LF source identities across checkouts but counts the bytes read from disk', () => {
        const root = mkdtempSync(resolve(tmpdir(), 'edugraph-source-eol-'));
        const file = resolve(root, 'spec.ts');
        const lf = 'const unit = "µm";\nexport {unit};\n';
        try {
            writeFileSync(file, lf);
            const hash = () => new SourceContentIndex(root).hash([file]);
            const expected = hash();
            for (const text of [lf.replaceAll('\n', '\r\n'), lf.replace(/\n$/, '\r\n')]) {
                writeFileSync(file, text);
                const index = new SourceContentIndex(root);
                expect(index.hash([file])).toBe(expected);
                expect(index.identities([file])).toEqual([{path: 'spec.ts', ...digestContent(lf)}]);
                expect(index.stats()).toMatchObject({files_read: 1, bytes_read: Buffer.byteLength(text)});
                expect(digestFile(file)).toEqual(digestContent(text));
            }
            for (const text of [lf.trimEnd(), lf.replace('µm', 'mm'), lf.replace('\n', '\r')]) {
                writeFileSync(file, text);
                expect(hash()).not.toBe(expected);
            }
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('keeps binary assets, unknown files and review instructions byte-exact', () => {
        const root = mkdtempSync(resolve(tmpdir(), 'edugraph-source-assets-'));
        try {
            for (const name of ['image.png', 'data.bin', 'system-instruction.md']) {
                const file = resolve(root, name);
                writeFileSync(file, 'a\r\nb');
                expect(new SourceContentIndex(root).identities([file])).toEqual([{path: name, ...digestFile(file)}]);
            }
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('orders UTF-8 paths deterministically without comparison sorting', () => {
        expect(radixSortUtf8(['z/file', 'a/z', 'a/a', 'a', 'ä/file']))
            .toEqual(['a', 'a/a', 'a/z', 'z/file', 'ä/file']);
    });

    it('skips long shared prefixes without changing byte ordering or mutating inputs', () => {
        const prefix = 'http://edugraph.io/edu/'.repeat(1500);
        const values = Object.freeze([`${prefix}Zero`, `${prefix}Addition`, `${prefix}Äquivalent`, `${prefix}Addend`]);
        expect(radixSortUtf8(values)).toEqual([
            `${prefix}Addend`, `${prefix}Addition`, `${prefix}Zero`, `${prefix}Äquivalent`
        ]);
        expect(values[0]).toBe(`${prefix}Zero`);
    });

    it('retains identical values and stable ties for distinct strings with identical UTF-8 encoding', () => {
        expect(radixSortUtf8(['same', 'same', 'same'])).toEqual(['same', 'same', 'same']);
        expect(radixSortUtf8(['', '', ''])).toEqual(['', '', '']);
        // Isolated high/low surrogates and U+FFFD all encode as the replacement character.
        const tied = ['prefix\uD800', 'prefix\uFFFD', 'prefix\uDC00'];
        expect(radixSortUtf8(tied)).toEqual(tied);
        expect(radixSortUtf8([...tied].reverse())).toEqual([...tied].reverse());
    });

    it('orders a prefix before its extensions, including empty strings and zero bytes', () => {
        expect(radixSortUtf8(['prefixx', 'prefix', 'prefix\0', '', 'prefixa']))
            .toEqual(['', 'prefix', 'prefix\0', 'prefixa', 'prefixx']);
        expect(radixSortUtf8(['prefix', 'prefixx'])).toEqual(['prefix', 'prefixx']);
        expect(radixSortUtf8([])).toEqual([]);
        expect(radixSortUtf8(['one'])).toEqual(['one']);
    });

    it('agrees with stable unsigned UTF-8 byte order for mixed Unicode strings', () => {
        const values = ['😀', '𐀀', '\uE000', 'é', 'e\u0301', '\uFFFD', '\uD800', '\uDC00', 'a', 'α', ''];
        const expected = [...values].sort((left, right) => Buffer.compare(Buffer.from(left), Buffer.from(right)));
        expect(radixSortUtf8(values)).toEqual(expected);
    });

    it('hashes a file set independently of discovery order and honors exclusions', () => {
        const root = mkdtempSync(resolve(tmpdir(), 'edugraph-content-identity-'));
        mkdirSync(resolve(root, 'nested'));
        writeFileSync(resolve(root, 'a.ts'), 'a');
        writeFileSync(resolve(root, 'nested', 'b.ts'), 'b');
        writeFileSync(resolve(root, 'nested', 'ignored.test.ts'), 'ignored');

        try {
            expect(digestFile(resolve(root, 'a.ts'))).toEqual(digestContent('a'));
            const include = (path: string): boolean => !path.endsWith('.test.ts');
            const directoryHash = new SourceContentIndex(root).hash([root], {include});
            const reversedHash = new SourceContentIndex(root).hash([
                resolve(root, 'nested', 'b.ts'),
                resolve(root, 'a.ts')
            ], {include});
            expect(directoryHash).toBe(reversedHash);

            writeFileSync(resolve(root, 'nested', 'ignored.test.ts'), 'changed');
            expect(new SourceContentIndex(root).hash([root], {include})).toBe(directoryHash);
            writeFileSync(resolve(root, 'nested', 'b.ts'), 'changed');
            expect(new SourceContentIndex(root).hash([root], {include})).not.toBe(directoryHash);
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('reads overlapping source files only once', () => {
        const root = mkdtempSync(resolve(tmpdir(), 'edugraph-source-index-'));
        mkdirSync(resolve(root, 'shared'), {recursive: true});
        writeFileSync(resolve(root, 'shared', 'one.ts'), 'one');
        writeFileSync(resolve(root, 'shared', 'two.ts'), 'two');

        try {
            const index = new SourceContentIndex(root);
            expect(index.identities([resolve(root, 'missing'), resolve(root, 'missing')])).toEqual([]);
            const complete = index.hash([resolve(root, 'shared')]);
            const subset = index.hash([resolve(root, 'shared', 'one.ts')]);
            const identities = index.identities([
                resolve(root, 'shared'),
                resolve(root, 'shared', 'one.ts')
            ]);

            expect(complete).not.toBe(subset);
            expect(identities.map(identity => identity.path)).toEqual([
                'shared/one.ts',
                'shared/two.ts'
            ]);
            expect(index.stats()).toEqual({
                directories_read: 1,
                files_read: 2,
                bytes_read: 6
            });
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });
});
