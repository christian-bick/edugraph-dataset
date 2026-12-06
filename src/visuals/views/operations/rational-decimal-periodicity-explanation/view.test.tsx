import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {buildRationalDecimalExpansion} from '../../../../generators/arithmetic/rational-decimal-expansions/domain.ts';
import {RationalDecimalPeriodicityExplanation} from './view.tsx';

it('presents the traces in both modes and shows the general proof only in the solution', () => {
    const data = buildRationalDecimalExpansion([[1, 16], [1, 6]], -1);
    const render = (isSolutionView: boolean) => renderToStaticMarkup(
        <RationalDecimalPeriodicityExplanation payload={{
            viewId: 'rational-decimal-periodicity-explanation', isSolutionView,
            problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed: 0
        }} />
    );
    expect(render(false)).toContain('before restoring the minus sign');
    expect(render(false)).toContain('Remainder');
    expect(render(false)).not.toContain('a nonzero remainder must recur');
    const solution = render(true);
    expect(solution).toContain('each later digit is 0');
    expect(solution).toContain('a nonzero remainder must recur');
    expect(solution).toContain('the same next digit and remainder');
    expect(solution).toContain('rational-decimal-repeating-digits');
});
