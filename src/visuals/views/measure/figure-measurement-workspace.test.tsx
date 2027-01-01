import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {FigureMeasurementScenesGenerator} from '../../../generators/geometry/figure-measurement-scenes/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {FigureMeasurementSceneProblem} from '../../../types/figure-measurement-scene.ts';
import {figureObjectName, initialFigureMeasurement, targetFigureVertices, updateFigureMeasurement} from './figure-measurement-workspace.ts';
import {MeasureDigitalProcedureCore} from './measure-digital-procedure/view.tsx';

const generator = new FigureMeasurementScenesGenerator();
const cases = [
    {method: 'pythagorean', goal: 'length'}, {method: 'similarity', goal: 'length'}, {method: 'similarity', goal: 'angle'},
    ...(['sine', 'cosine', 'tangent'] as const).flatMap(ratio => [
        {method: 'trigonometry', ratio, goal: 'length'}, {method: 'trigonometry', ratio, goal: 'angle'}
    ] as const)
] as const;

function render(data: FigureMeasurementSceneProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<MeasureDigitalProcedureCore payload={{viewId: 'measure-digital-procedure',
        problem: {type: 'measurement', data, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it.each(cases)('constructs, derives and measures the same object for %j', scene => {
    setSeed(12);
    const {data} = generator.generate({scene});
    const question = render(data, false);
    const solution = render(data, true);
    const constructedRole = data.goal.kind === 'length' ? 'constructed-segment' : 'constructed-angle';
    expect(question).toContain('Geometry tool commands');
    expect(question).not.toMatch(/<(button|form|input|select)\b/);
    expect(question).not.toContain(`data-role="${constructedRole}"`);
    expect(question).not.toContain('data-role="measurement-step"');
    expect(solution).toContain(`data-role="${constructedRole}"`);
    expect(solution).toContain(figureObjectName(data));
    expect(solution.match(/data-role="measurement-step"/g)).toHaveLength(3);
    expect(solution).toContain('Agrees to two decimal places.');

    const initial = initialFigureMeasurement(data, false);
    const tool = data.goal.kind;
    expect(updateFigureMeasurement(data, initial, {kind: 'measure', tool}).record).toHaveLength(0);
    const points = targetFigureVertices(data).reduce((state, point) => updateFigureMeasurement(data, state, {kind: 'point', point}), initial);
    const constructed = updateFigureMeasurement(data, points, {kind: 'construct', tool});
    expect(constructed.constructed).toBe(true);
    const method = data.method === 'trigonometry' ? data.ratio : data.method;
    const selected = updateFigureMeasurement(data, constructed, {kind: 'method', method});
    expect(updateFigureMeasurement(data, selected, {kind: 'record', input: '1', work: ''}).feedback).toContain('Write the calculation');
    const recorded = updateFigureMeasurement(data, selected, {kind: 'record', input: data.goal.toolValue.toFixed(2), work: 'My formula'});
    const measured = updateFigureMeasurement(data, recorded, {kind: 'measure', tool});
    expect(measured.record).toHaveLength(3);
    expect(measured.record.at(-1)).toEqual(initialFigureMeasurement(data, true).record.at(-1));
    expect(updateFigureMeasurement(data, measured, {kind: 'reset'})).toEqual(initial);
});

it('checks vertex order and reports a calculation that differs from the measured value', () => {
    setSeed(18);
    const {data} = generator.generate({scene: {method: 'similarity', goal: 'angle'}});
    if (data.method !== 'similarity' || data.goal.kind !== 'angle') throw new Error('Expected the similar-angle scene.');
    const initial = initialFigureMeasurement(data, false);
    const select = (points: readonly ('D' | 'E' | 'F')[]) => points.reduce((state, point) =>
        updateFigureMeasurement(data, state, {kind: 'point', point}), initial);
    const command = {kind: 'construct', tool: 'angle'} as const;
    expect(updateFigureMeasurement(data, select(['D', 'E', 'F']), command).feedback).toContain('vertex in the middle');
    const constructed = updateFigureMeasurement(data, select(['F', 'D', 'E']), command);
    const method = updateFigureMeasurement(data, constructed, {kind: 'method', method: 'similarity'});
    const recorded = updateFigureMeasurement(data, method, {kind: 'record', input: '1', work: 'angle = 1°'});
    const measured = updateFigureMeasurement(data, recorded, {kind: 'measure', tool: 'angle'});
    expect(measured.feedback).toContain('The readings differ');
    expect(() => render({...data, goal: {...data.goal, toolValue: 1}}, true)).toThrow('derived figure measurement');
});
