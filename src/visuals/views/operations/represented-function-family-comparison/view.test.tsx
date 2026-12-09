import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import generator from '../../../../generators/algebra/function-family-comparison-pairs/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import type {Representation} from '../paired-function-representations.ts';
import {FamilyComparisonTask} from './task.tsx';
const forms: readonly Representation[] = ['graph', 'equation', 'table', 'description'];
it.each(['maximum', 'zeros', 'monotonicity', 'asymptotes', 'period'] as const)(
    'shows both representations and justified answers across each %s pair',
    property => {
        for (const formA of forms)
            for (const formB of forms) {
                if (formA === formB) continue;
                for (let i = 0; i < 4; i++) {
                    setSeed(i);
                    const {data} = generator.generate({property});
                    const pair = [formA, formB] as const;
                    const q = renderToStaticMarkup(<FamilyComparisonTask data={data} forms={pair} answer={false} />),
                        s = renderToStaticMarkup(<FamilyComparisonTask data={data} forms={pair} answer />);
                    expect(q).not.toContain('Worked answer');
                    expect(s).toContain('Worked answer');
                    expect(q.includes('<svg')).toBe(pair.includes('graph'));
                    expect(q.includes('<table')).toBe(pair.includes('table'));
                    expect(q + s).not.toMatch(/NaN|Infinity/);
                    if (property === 'zeros' && pair.includes('table')) expect(q).toContain('integer between −3 and 3');
                    if (property === 'period' && pair.includes('table')) expect(q).toContain('consecutive extrema');
                    if (property === 'asymptotes' && pair.includes('table'))
                        expect(q).toContain('equally far to either side');
                }
            }
    }
);
