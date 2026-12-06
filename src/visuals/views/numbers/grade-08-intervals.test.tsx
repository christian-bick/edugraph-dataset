import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {IrrationalRationalBoundsGenerator} from '../../../generators/number/irrational-rational-bounds/generator.ts';
import {RealNumberCharacterizationsGenerator} from '../../../generators/number/real-number-characterizations/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import {IrrationalNumberlinePositioning} from './irrational-numberline-positioning/view.tsx';
import {RealDecimalExpansionExplanation} from './real-decimal-expansion-explanation/view.tsx';

it('marks a real hundredth-size bracket on the zoomed solution line', () => {
    setSeed(12);
    const {data} = new IrrationalRationalBoundsGenerator().generate({profile: 'location'});
    if (data.kind !== 'irrational-location') throw new Error('Expected an irrational positioning payload.');
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<IrrationalNumberlinePositioning payload={{
        viewId: 'irrational-numberline-positioning', isSolutionView, problem: {type: 'arithmetic', data, labels: []},
        targetLabels: [], seed: 12
    }} />);
    const question = render(false);
    expect(question).toContain('data-scale="tenths"');
    expect(question).not.toContain('data-scale="hundredths"');
    expect(question).not.toContain('data-role="decimal-bracket"');
    expect(question).not.toContain('data-role="irrational-marker"');

    const solution = render(true);
    const zoom = solution.slice(solution.indexOf('data-scale="hundredths"'));
    const bracket = zoom.match(/<rect x="([^"]+)" y="61" width="([^"]+)"[^>]+data-role="decimal-bracket"/);
    const marker = zoom.match(/<circle cx="([^"]+)"[^>]+data-role="irrational-marker"/);
    expect(bracket).not.toBeNull();
    expect(marker).not.toBeNull();
    expect(Number(marker![1])).toBeGreaterThan(Number(bracket![1]));
    expect(Number(marker![1])).toBeLessThan(Number(bracket![1]) + Number(bracket![2]));
    const {hundredthsIndex, tickValues} = data.zoom;
    expect(zoom).toContain(tickValues[hundredthsIndex]!.toFixed(2));
    expect(zoom).toContain(tickValues[hundredthsIndex + 1]!.toFixed(2));
});

it.each([
    [380213, 'recurs. From that remainder'],
    [1400903640, 'this nonzero magnitude sits at a left endpoint']
])('links decimal refinement to the exact division remainder at seed %i', (seed, explanation) => {
    setSeed(seed);
    const {data} = new RealNumberCharacterizationsGenerator().generate({domain: 'intervals'});
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<RealDecimalExpansionExplanation payload={{
        viewId: 'real-decimal-expansion-explanation', isSolutionView, problem: {type: 'arithmetic', data, labels: []},
        targetLabels: [], seed
    }} />);
    expect(render(false)).not.toContain('data-role="decimal-remainders"');
    expect(render(true)).toContain(explanation);
});
