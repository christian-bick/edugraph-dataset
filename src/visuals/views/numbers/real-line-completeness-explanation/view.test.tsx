import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {RealNumberCharacterizationsGenerator} from '../../../../generators/number/real-number-characterizations/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {RealLineCompletenessExplanationCore} from './view.tsx';

it('keeps the scaled geometric witness and closed intervals visible in both modes', () => {
    setSeed('closed-intervals');
    const {data} = new RealNumberCharacterizationsGenerator().generate({domain: 'nested-completeness'});
    if (data.kind !== 'real-nested-intervals') throw new Error('Expected the diagonal witness.');
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<RealLineCompletenessExplanationCore payload={{
        viewId: 'real-line-completeness-explanation', isSolutionView, seed: 1, targetLabels: [],
        problem: {type: 'arithmetic', data, labels: []}
    }} />);
    const question = render(false);
    const solution = render(true);
    for (const html of [question, solution]) {
        expect(html).toContain('transferred from zero to a scaled number line');
        expect(html).toContain('data-role="diagonal-point"');
        expect(html).toContain('[1.414, 1.415]');
        expect(html.match(/data-role="closed-interval"/g)).toHaveLength(data.intervals.length);
    }
    expect(question).not.toContain('√2');
    expect(question).not.toContain('completeness guarantees');
    expect(solution).toContain('<strong>√2</strong>');
    expect(solution).toContain('completeness guarantees');
    expect(solution).toContain('the common point is unique');
    expect(solution).toContain('common factor of 2');
    expect(solution).toContain('no rational number is the common point');
});
