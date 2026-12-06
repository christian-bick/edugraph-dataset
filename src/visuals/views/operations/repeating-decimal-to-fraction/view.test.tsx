import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {buildFractionConversion} from '../../../../generators/arithmetic/rational-decimal-expansions/domain.ts';
import {RepeatingDecimalToFraction} from './view.tsx';

it('marks the complete period without revealing either fraction in the question', () => {
    const data = buildFractionConversion([[1, 25], [1, 33]], -1);
    const render = (isSolutionView: boolean) => renderToStaticMarkup(
        <RepeatingDecimalToFraction payload={{
            viewId: 'repeating-decimal-to-fraction', isSolutionView,
            problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed: 0
        }} />
    );
    expect(render(false)).toContain('rational-decimal-repeating-digits">03');
    expect(render(false)).not.toContain('cancel');
    expect(render(false)).not.toContain('>33<');
    expect(render(true)).toContain('the identical repeating tails is 0');
    expect(render(true)).toContain('>33<');
    expect(render(true)).toContain('>-3<');
});
