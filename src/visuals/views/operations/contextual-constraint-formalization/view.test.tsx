import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import generator from '../../../../generators/algebra/contextual-constraint-models/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {ContextualConstraintTask} from '../contextual-constraint-display.tsx';

it('reveals every formalized condition and its domain in the worked answer', () => {
    setSeed(392557774);
    const {data} = generator.generate({constraint: 'equation'});
    const task = (mode: 'formalization' | 'viability', answer: boolean) =>
        renderToStaticMarkup(<ContextualConstraintTask data={data} mode={mode} answer={answer}/>);
    const domain = 'Each variable is a nonnegative whole number.';
    const question = task('formalization', false);
    expect(question).not.toContain(domain);
    expect(question).not.toContain('aria-label="Worked answer"');
    const solution = task('formalization', true);
    const panel = solution.match(/<section[^>]*aria-label="Worked answer"[^>]*>(.*?)<\/section>/s)?.[0];
    expect(panel).toContain('bg-emerald-50');
    expect(panel?.replace(/<[^>]+>/g, '')).toContain('3x + 4y + 5z = 37');
    expect(panel).toContain(domain);
    const viability = task('viability', false);
    expect(viability).toContain(domain);
    expect(viability).not.toContain('aria-label="Worked answer"');
});
