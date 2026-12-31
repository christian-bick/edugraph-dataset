import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {counterColor, WoodenCounter} from './WoodenCounter.tsx';

describe('individual painted counters', () => {
    it('varies color by seed and gives adjacent groups different colors', () => {
        expect([0, 1, 2, 3].map(counterColor)).toEqual(['red', 'blue', 'green', 'red']);
    });

    it('selects one distinct crop per shape and color while leaving the material out of the prompt', () => {
        const crops = new Set<string>();
        for (const shape of ['circle', 'square', 'triangle'] as const) {
            for (const color of ['red', 'blue', 'green'] as const) {
                const markup = renderToStaticMarkup(<WoodenCounter shape={shape} color={color} size={48} />);
                expect(markup).toContain(`alt="${color} ${shape}"`);
                expect(markup.match(/<img /g)).toHaveLength(1);
                expect(markup).toContain('overflow-hidden');
                crops.add(markup.match(/left:[^"]+/)![0]);
            }
        }
        expect(crops.size).toBe(9);
    });
});
