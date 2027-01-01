import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {AlgebraScoreContextEquivalenceGenerator} from '../../../../generators/algebra/algebra-score-context-equivalence/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {AlgebraContextualExpressionRewriteCore} from './view.tsx';

it('leaves the adjustment open and then renders the completed, distributed and collected symbolic forms', () => {
    setSeed(12);
    const {data} = new AlgebraScoreContextEquivalenceGenerator().generate({});
    const html = (isSolutionView: boolean) => renderToStaticMarkup(<AlgebraContextualExpressionRewriteCore payload={{
        problem: {type: 'arithmetic', data, labels: []}, viewId: 'algebra-contextual-expression-rewrite', targetLabels: [], seed: 12, isSolutionView
    }} />);
    expect(html(false)).toContain('Final score = adjustment +');
    expect(html(false)).not.toContain('collected-score');
    const solution = html(true);
    for (const role of ['completed-score', 'distributed-score', 'collected-score']) expect(solution).toContain(`data-role="${role}"`);
    expect(solution).toContain('data-symbol-id="x"');
});
