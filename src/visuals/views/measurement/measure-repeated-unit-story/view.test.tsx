import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {RepeatedUnitModelProblem} from '../../../../types/repeated-unit-model.ts';
import {MeasureRepeatedUnitStoryCore} from './view.tsx';

it.each([
    ['length', 1, 1, 5, 'cm'], ['area', 2, 1, 4, 'cm²'], ['volume', 2, 2, 8, 'cm³']
] as const)('shows all %s units and calculates their standard measure in Solution Mode', (dimension, rows, layers, unitSize, unit) => {
    const count = 3 * rows * layers;
    const data: RepeatedUnitModelProblem = {kind: 'repeated-unit-model', dimension, columns: 3, rows, layers,
        unitSize, count, measure: count * unitSize};
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<MeasureRepeatedUnitStoryCore payload={{
        problem: {type: 'measurement', data, labels: []}, viewId: 'measure-repeated-unit-story', targetLabels: [], seed: 1, isSolutionView
    }} />);
    const question = render(false);
    expect(question.match(/data-role="repeated-unit"/g)).toHaveLength(count);
    expect(question.match(/data-role="unit-layer"/g)).toHaveLength(layers);
    expect(question).not.toContain('standard-measure');
    expect(render(true)).toContain(`${count} × ${unitSize} ${unit} = ${count * unitSize} ${unit}`);
});
