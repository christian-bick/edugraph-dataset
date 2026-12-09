import {Area, Scope} from 'edugraph-ts';
import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {IndexedSequencesGenerator} from '../../../../generators/algebra/indexed-sequences/generator.ts';
import {SignedAffineQuantityGenerator} from '../../../../generators/algebra/signed-affine-quantity/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {GrowthRuleConstructionViewSchema} from './spec.ts';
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

it('shows the sequence observations as a table and explicit pairs when both are requested', () => {
    const seed = 19389;
    setSeed(seed);
    const {data} = new IndexedSequencesGenerator().generate({profile: 'geometric-changing'});
    const source = GrowthRuleConstructionViewSchema.source[1]([Area.OrderedCoordinatePair, Scope.TabularAlgebraicRepresentation]);
    expect(source).toBe('pair-table');
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<GrowthRuleConstruction config={{source}}
        payload={{problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed, isSolutionView,
            viewId: 'growth-rule-construction'}}/>);
    for (const isSolutionView of [false, true]) {
        const html = render(isSolutionView);
        expect(html).toContain('<table');
        expect(html).toContain('The ordered pairs (input, output) are');
        for (const {index, value} of data.terms.slice(1, 3)) expect(html).toContain(`(${index}, ${value})`);
    }
});
