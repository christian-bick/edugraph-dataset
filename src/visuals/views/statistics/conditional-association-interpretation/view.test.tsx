import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {BivariateCategoricalDataGenerator} from '../../../../generators/statistics/bivariate-categorical-data/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {ConditionalAssociationInterpretationCore} from './view.tsx';

it('shows equal reduced proportions from unequal group totals only in the solution', () => {
    setSeed(715870161);
    const {data} = new BivariateCategoricalDataGenerator().generate({measure: 'relative'});
    expect(data.conditional).toMatchObject({numerators: [3, 6], denominators: [6, 12], differs: false});

    const render = (isSolutionView: boolean) => renderToStaticMarkup(<ConditionalAssociationInterpretationCore
        payload={{viewId: 'conditional-association-interpretation', problem: {type: 'statistics', data, labels: []},
            seed: 1, targetLabels: [], isSolutionView}} />);
    const question = render(false);
    const solution = render(true);
    expect(question).not.toContain('= 1/2');
    expect(question).not.toContain('3/18');
    expect(solution).toContain('3/6 = 1/2');
    expect(solution).toContain('6/12 = 1/2');
    expect(solution).toContain('The proportions agree');
});
