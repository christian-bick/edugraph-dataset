import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {EventualGrowthRelationsGenerator} from '../../../../generators/algebra/eventual-growth-relations/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {EventualGrowthComparison} from './view.tsx';

it.each(['affine', 'quadratic', 'higher-degree'] as const)('moves from three observed gaps to a prediction for %s growth', profile => {
    setSeed(19389);
    const {data} = new EventualGrowthRelationsGenerator().generate({profile});
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<EventualGrowthComparison payload={{
        problem: {type: 'arithmetic', data, labels: []}, viewId: 'eventual-growth-comparison', targetLabels: [],
        seed: 19389, isSolutionView
    }}/>);
    const question = render(false);
    expect(question).toContain('Use that pattern to predict');
    expect(question).toContain('<table');
    expect(question.match(/<svg /g)).toHaveLength(2);
    const solution = render(true);
    const tail = data.checkpoints.slice(-3);
    const gaps = tail.map(row => row.exponential - row.polynomial);
    expect(gaps[0]).toBeGreaterThan(0);
    expect(gaps[0]).toBeLessThan(gaps[1]!);
    expect(gaps[1]).toBeLessThan(gaps[2]!);
    for (const row of tail) expect(solution).toContain(`${row.exponential} − ${row.polynomial}`);
    expect(solution).toContain('This pattern suggests');
    expect(solution).toContain('The growth laws confirm the ordering');
    expect(solution).toContain('E gains more than P in each such step and the gap grows.');
});
