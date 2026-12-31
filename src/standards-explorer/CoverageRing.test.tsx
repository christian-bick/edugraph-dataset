import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {CoverageRing} from './CoverageRing.tsx';

describe('coverage ring', () => {
    it.each([true, false])('splits the combined match percentage into adjacent arcs (compact: %s)', compact => {
        const html = renderToStaticMarkup(
            <CoverageRing compact={compact} targets={{matched: 213, matchedInFullyCovered: 38, total: 484}}/>
        );
        expect(html).toContain('>44%</span>');
        expect(html).toContain('38 in fully covered entries, 175 in partially covered entries');
        expect(html.match(/pathLength="484"/g)).toHaveLength(2);
        expect(html).toContain('stroke-dasharray="38 484"');
        expect(html).toContain('stroke-dasharray="175 484"');
        expect(html).toContain('stroke-dashoffset="-38"');
    });

    it('draws only the empty track when no targets are defined', () => {
        const html = renderToStaticMarkup(
            <CoverageRing targets={{matched: 0, matchedInFullyCovered: 0, total: 0}}/>
        );
        expect(html).toContain('>0%</span>');
        expect(html).not.toContain('stroke-dasharray');
    });
});
