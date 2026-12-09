import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {AlgebraCovariationGenerator} from '../../../../generators/algebra/algebra-covariation/generator.ts';
import generator from '../../../../generators/algebra/growth-model-laws/generator.ts';
import {QuadraticRationalContextsGenerator} from '../../../../generators/algebra/quadratic-rational-contexts/generator.ts';
import {SignedAffineQuantityGenerator} from '../../../../generators/algebra/signed-affine-quantity/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {affineRule} from '../../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {quadraticRationalContext} from '../../../../types/problem-guards/quadratic-rational-context.ts';
import {ScaledRelation} from './view.tsx';

type GraphPayload = ViewRenderPayload<'algebra-relation-scaled-graph'>;
const text = (markup: string) => markup.replace(/<[^>]+>/g, '');
const graph = (data: GraphPayload['problem']['data'], seed: number, isSolutionView: boolean) => {
    const payload: GraphPayload = {viewId: 'algebra-relation-scaled-graph', seed, problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], isSolutionView};
    return renderToStaticMarkup(<ScaledRelation payload={payload}/>);
};

it('graphs the exponential equation as a relation and checks its two coordinates in opposite directions', () => {
    const seed = 1336421334;
    setSeed(seed);
    const {data} = generator.generate({family: 'exponential'});
    const question = graph(data, seed, false);
    expect(text(question)).toContain('Graph every real pair (t, A)');
    expect(question).toContain('<i>A</i> − 96 · 1.5<sup><i>t</i></sup> = 0');
    expect(text(question)).toContain('0 ≤ t ≤ 3');
    expect(text(question)).not.toMatch(/input|output/i);
    expect(question).not.toContain('Worked answer');
    expect(question).not.toContain('<circle');

    const solution = graph(data, seed, true);
    const worked = solution.match(/<section[^>]*aria-label="Worked answer"[^>]*>(.*?)<\/section>/s)?.[0] ?? '';
    expect(worked).toContain('bg-emerald-50');
    expect(worked).toContain('(0, 96) satisfies the equation because 96 − 96 · 1.5<sup>0</sup> = 0');
    expect(worked).toContain('1.5<sup><i>t</i></sup> = 324/96 = 1.5<sup>3</sup>');
    expect(text(worked)).toContain('other endpoint (3, 324)');
    expect(text(worked)).toContain('Horizontal ticks are 0.5 hours apart.');
    expect(text(worked)).toContain('Vertical ticks are 100 liters apart.');
    expect(solution).toContain('t — Elapsed time (hours)');
    expect(solution).toContain('A — Water in a tank (liters)');
    expect(solution).toContain('stroke="#047857"');
});

it('plots only the satisfying whole-number seating pairs on the chosen scales', () => {
    const seed = 1394575837;
    setSeed(seed);
    const {data} = new QuadraticRationalContextsGenerator().generate({family: 'quadratic', roles: 'locus'});
    const question = graph(data, seed, false);
    expect(text(question)).toContain('Graph every pair (n, S)');
    expect(text(question)).toContain('The quantity n must be a whole number.');
    expect(text(question)).toContain('3 ≤ n ≤ 6');
    expect(text(question)).not.toMatch(/input|output/i);
    expect(question).not.toContain('<circle');
    const solution = graph(data, seed, true);
    expect(solution.match(/<circle\b/g)).toHaveLength(4);
    expect(solution).not.toContain('<path');
    expect(solution.match(/fill="#047857"/g)).toHaveLength(4);
    expect(solution).toContain('bg-emerald-50');
    expect(text(solution)).toContain('(3, 96), (4, 144), (5, 200), (6, 264)');
    expect(solution).toContain('264 − (4 · 6<sup>2</sup> + 20 · 6) = 0');
    expect(text(solution)).toContain('Horizontal ticks are 1 row apart. Vertical ticks are 50 seats apart.');
});

it('graphs the admissible time and cost pairs of the rental relation on labeled scales', () => {
    const seed = 193451071;
    setSeed(seed);
    const {data} = new AlgebraCovariationGenerator().generate({relations: 'numerical-correspondence', scaledLine: true});
    const question = graph(data, seed, false), solution = graph(data, seed, true);
    expect(text(question)).toContain('Graph every real pair (t, C)');
    expect(text(question)).toContain('0 ≤ t ≤ 4');
    expect(text(question)).not.toMatch(/input|output/i);
    expect(question).not.toContain('<path');
    expect(solution).toContain('bg-emerald-50');
    expect(solution).toMatch(/<path d="M [^"]* L [^"]*" fill="none" stroke="#047857"/);
    expect(text(solution)).toContain('(9 − 1) / 2 = 4.');
    expect(text(solution)).toContain('endpoints are (0, 1) and (4, 9)');
    expect(text(solution)).toContain('t — Rental duration (hours)');
    expect(text(solution)).toContain('C — Rental cost (dollars)');
    expect(text(solution)).toContain('Horizontal ticks are 1 hour apart. Vertical ticks are 2 dollars apart.');
});

it('allows fractional costs at whole-number item counts', () => {
    setSeed(1);
    const {data} = new AlgebraCovariationGenerator().generate({relations: 'numerical-correspondence', scaledLine: true});
    const question = graph(data, 1, false), solution = graph(data, 1, true);
    expect(text(question)).toContain('Graph every pair (n, C)');
    expect(text(question)).toContain('The quantity n must be a whole number.');
    expect(text(solution)).toContain('(1, 0.75), (2, 1.25), (3, 1.75), (4, 2.25)');
    expect(solution.match(/<circle\b/g)).toHaveLength(4);
    expect(solution).not.toContain('<path');
});

it('shows a continuous parabolic arc for real widths and areas', () => {
    const data = quadraticRationalContext({kind: 'garden-plots', plots: 2, extraLength: 3}, 1, 4, 2, 'locus');
    const question = graph(data, 1, false), solution = graph(data, 1, true);
    expect(text(question)).toContain('Graph every real pair (w, A)');
    expect(text(question)).toContain('1 ≤ w ≤ 4');
    expect(solution).toMatch(/<path d="M [^"]* Q [^"]*" fill="none" stroke="#047857"/);
    expect(solution.match(/<circle\b/g)).toHaveLength(2);
    expect(text(solution)).toContain('confirming (4, 56)');
});

it('checks signed coordinates in both directions and keeps horizontal lines defined', () => {
    const seed = 1379889392;
    setSeed(seed);
    const {data} = new SignedAffineQuantityGenerator().generate({relations: 'signed-model', twoVariables: true});
    const question = graph(data, seed, false), solution = graph(data, seed, true);
    expect(text(question)).toContain('Graph every real pair (t, y)');
    expect(text(question)).not.toMatch(/input|output/i);
    expect(question).not.toContain('<path');
    expect(solution).toContain('bg-emerald-50');
    expect(solution).toMatch(/<path d="M [^"]* L [^"]*" fill="none" stroke="#047857"/);
    expect(text(solution)).toContain('(−8 − (−2)) / (−1.5) = 4.');
    expect(text(solution)).toContain('endpoints are (0, −2) and (4, −8)');
    expect(text(solution)).toContain('Horizontal ticks are 1 minute apart. Vertical ticks are 2 meters apart.');
    const flat = {...data, relation: affineRule(0, -2, [0, 1, 3, 4])};
    expect(text(graph(flat, seed, true))).toContain('When y = −2, every t in the given interval satisfies the equation.');
});
