import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {SignedAffineQuantityGenerator} from '../../../../generators/algebra/signed-affine-quantity/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {GrowthRuleConstruction} from './view.tsx';

it.each([
    {seed: 1422393412, output: 'Height relative to a marker (meters)', input: 'Elapsed time (seconds)',
        observations: [{x: 1, y: -7.5}, {x: 3, y: -10.5}]},
    {seed: 1408045487, output: 'Air temperature (°C)', input: 'Elapsed time (hours)',
        observations: [{x: 2, y: 7}, {x: 4, y: 10}]}
])('uses an unrotated axis caption and exact graph ticks for both marked observations, seed $seed',
    ({seed, input, output, observations}) => {
        setSeed(seed);
        const {data} = new SignedAffineQuantityGenerator().generate({relations: 'signed-model'});
        expect([data.parameterWitness.first, data.parameterWitness.second]).toEqual(observations);
        const render = (isSolutionView: boolean) => renderToStaticMarkup(<GrowthRuleConstruction config={{source: 'graph'}}
            payload={{problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed, isSolutionView,
                viewId: 'growth-rule-construction'}}/>);
        const question = render(false);
        const figure = question.match(/<figure>.*?<\/figure>/)?.[0] ?? '';
        const svg = figure.match(/<svg.*?<\/svg>/)?.[0] ?? '';
        expect(figure.split('<svg')[0]).toContain(output);
        expect(svg).toContain(`>${input}</text>`);
        expect(svg).not.toContain(output);
        expect(svg).toContain('<polyline');
        expect(svg.match(/<rect /g)).toHaveLength(2);
        for (const {x, y} of observations) {
            expect(svg).toContain(`>${x}</text>`);
            expect(svg).toContain(`>${y}</text>`);
            expect(question).not.toContain(`(${x}, ${y})`);
        }
        expect(question).toContain('Write an equation for the output for every allowed input.');
        expect(question).not.toContain('f(x) =');
        const solution = render(true);
        expect(solution).toContain(figure);
        expect(solution).toContain('f(x) =');
    });
