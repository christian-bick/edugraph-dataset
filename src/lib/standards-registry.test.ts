import {fileURLToPath} from 'node:url';
import {describe, expect, it} from 'vitest';
import {listUnionSpecs} from './spec-catalog.ts';
import {readStandardsHierarchy, standardsRegistry} from './standards-registry.ts';

const root = fileURLToPath(new URL('../..', import.meta.url));

describe('available source adapters', () => {
    it('defaults legacy selections to CCSS Content and isolates registration from union membership', async () => {
        expect(readStandardsHierarchy(root)).toMatchObject({standard: 'ccss', dimension: 'content', defaultRoot: 'K'});
        expect(standardsRegistry.kmk.displayName).toBe('Bildungsstandards der KMK');
        expect(readStandardsHierarchy(root, {standard: 'kmk'})).toMatchObject({
            standard: 'kmk', dimension: 'content', defaultRoot: 'KMK.P22.i1'
        });
        expect(await listUnionSpecs()).toEqual(['ccss']);
    });

    it('reserves Processes and rejects unsupported selections', () => {
        expect(() => readStandardsHierarchy(root, {dimension: 'processes'})).toThrow('Unsupported standards selection');
        expect(() => readStandardsHierarchy(root, {standard: 'constructor' as 'kmk'})).toThrow('Unsupported standard');
    });
});
