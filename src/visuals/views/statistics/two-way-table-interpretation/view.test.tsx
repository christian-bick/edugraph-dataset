import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {BivariateCategoricalDataGenerator} from '../../../../generators/statistics/bivariate-categorical-data/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {selectTwoWayTableCell} from '../two-way-table-focus.ts';
import {TwoWayTableInterpretationCore} from './view.tsx';

it('interprets the selected joint cell and its own row margin in context', () => {
    setSeed(21);
    const {data} = new BivariateCategoricalDataGenerator().generate({measure: 'relative'});
    const [row, column] = [1, 1] as const;
    const solution = renderToStaticMarkup(<TwoWayTableInterpretationCore
        payload={{viewId: 'two-way-table-interpretation', problem: {type: 'statistics', data, labels: []},
            seed: 1, targetLabels: [], isSolutionView: true}}
        config={{cell: [row, column]}} />);
    expect(solution.match(/border-indigo-400/g)).toHaveLength(2);
    expect(solution).toContain(`“${data.row.levels[row]}” and “${data.column.levels[column]}” together`);
    expect(solution).toContain(`There are ${data.counts[row][column]} out of ${data.total} people in that cell`);
    expect(solution).toContain(`That is ${data.rowTotals[row]} out of ${data.total} people`);
});

it('selects all four joint cells deterministically', () => {
    const selections = new Set<string>();
    for (let seed = 0; seed < 24; seed++) {
        setSeed(seed);
        const first = selectTwoWayTableCell();
        setSeed(seed);
        expect(selectTwoWayTableCell()).toEqual(first);
        selections.add(first.join(','));
    }
    expect(selections).toEqual(new Set(['0,0', '0,1', '1,0', '1,1']));
});
