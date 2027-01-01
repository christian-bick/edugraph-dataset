import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {PlaneMeasurementScenesGenerator} from '../../../generators/geometry/plane-measurement-scenes/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {PlaneMeasurementSceneProblem} from '../../../types/plane-measurement-scene.ts';
import {MeasureDigitalProcedureCore} from './measure-digital-procedure/view.tsx';
import {constructionPoints, initialPlaneMeasurement, measurementName, measurementReading,
    updatePlaneMeasurement} from './plane-measurement-workspace.ts';

const generator = new PlaneMeasurementScenesGenerator();
const cases = [
    ['rectangle', 'region'], ['rectangle', 'boundary'], ['triangle', 'region'],
    ['triangle', 'boundary'], ['circle', 'region'], ['circle', 'boundary']
] as const;

function render(data: PlaneMeasurementSceneProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<MeasureDigitalProcedureCore payload={{viewId: 'measure-digital-procedure',
        problem: {type: 'measurement', data, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it.each(cases)('builds a %s and records its %s only after the ordered commands run', (figure, goal) => {
    setSeed(12);
    const {data} = generator.generate({scene: {figure, goal}});
    const question = render(data, false);
    const solution = render(data, true);
    expect(question).toContain(`Measure the ${measurementName(data, goal)} of the ${figure}`);
    expect(question).toContain('Geometry tool commands');
    expect(question).not.toContain('<button');
    expect(question).not.toContain('data-role="constructed-figure"');
    expect(question).not.toContain('data-role="measurement-step"');
    expect(solution).toContain('data-role="constructed-figure"');
    expect(solution.match(/data-role="measurement-step"/g)).toHaveLength(4);
    expect(solution).toContain('data-role="measurement-distinction"');
    expect(solution).toContain('bg-emerald-50');
    expect(solution).toContain(goal === 'region' ? 'cm²' : 'cm');
    expect(solution.includes('π')).toBe(figure === 'circle');

    const initial = initialPlaneMeasurement(data, false);
    const construction = {kind: 'construct', tool: figure === 'circle' ? 'circle' : 'polygon'} as const;
    expect(updatePlaneMeasurement(data, initial, construction).record).toHaveLength(0);
    const selected = constructionPoints(data.geometry).reduce((state, point) =>
        updatePlaneMeasurement(data, state, {kind: 'point', point: point.id}), initial);
    const built = updatePlaneMeasurement(data, selected, construction);
    expect(built.constructed).toBe(true);
    expect(built.record).toHaveLength(1);
    const objectSelected = updatePlaneMeasurement(data, built, {kind: 'select', object: goal});
    const early = updatePlaneMeasurement(data, objectSelected, {kind: 'measure', object: goal});
    expect(early.record).toHaveLength(2);
    expect(early.feedback).toContain('Measure the dimensions');
    const dimensions = updatePlaneMeasurement(data, early, {kind: 'dimensions'});
    const complete = updatePlaneMeasurement(data, dimensions, {kind: 'measure', object: goal});
    expect(complete.record).toEqual(initialPlaneMeasurement(data, true).record);
    expect(complete.record.at(-1)).toEqual(measurementReading(data, goal));
    expect(updatePlaneMeasurement(data, complete, {kind: 'reset'})).toEqual(initial);
});

it('rejects crossed vertices and wrong tools while allowing either boundary order', () => {
    setSeed(5);
    const {data} = generator.generate({scene: {figure: 'rectangle', goal: 'region'}});
    const initial = initialPlaneMeasurement(data, false);
    const select = (points: readonly ('A' | 'B' | 'C' | 'D')[]) => points.reduce((state, point) =>
        updatePlaneMeasurement(data, state, {kind: 'point', point}), initial);
    const attempt = updatePlaneMeasurement(data, select(['A', 'C', 'B', 'D']), {kind: 'construct', tool: 'polygon'});
    expect(attempt.constructed).toBe(false);
    expect(attempt.feedback).toContain('in order around');
    const reverse = select(['C', 'B', 'A', 'D']);
    expect(updatePlaneMeasurement(data, reverse, {kind: 'construct', tool: 'circle'}).constructed).toBe(false);
    const built = updatePlaneMeasurement(data, reverse, {kind: 'construct', tool: 'polygon'});
    expect(built.constructed).toBe(true);
    expect(built.record[0]?.objects).toBe('C → B → A → D');
    expect(() => render({...data, measures: {...data.measures, region: data.measures.region + 1}}, true))
        .toThrow('exact constructible plane figure');
});

it('requires the circle center before its perimeter point and a compatible measurement tool', () => {
    setSeed(11);
    const {data} = generator.generate({scene: {figure: 'circle', goal: 'boundary'}});
    const initial = initialPlaneMeasurement(data, false);
    const select = (points: readonly ('O' | 'R')[]) => points.reduce((state, point) =>
        updatePlaneMeasurement(data, state, {kind: 'point', point}), initial);
    const command = {kind: 'construct', tool: 'circle'} as const;
    expect(updatePlaneMeasurement(data, select(['R', 'O']), command).feedback).toContain('center first');
    const built = updatePlaneMeasurement(data, select(['O', 'R']), command);
    const selected = updatePlaneMeasurement(data, built, {kind: 'select', object: 'region'});
    const measured = updatePlaneMeasurement(data, selected, {kind: 'dimensions'});
    expect(updatePlaneMeasurement(data, measured, {kind: 'measure', object: 'boundary'}).record).toHaveLength(3);
    expect(updatePlaneMeasurement(data, measured, {kind: 'measure', object: 'region'}).feedback).toContain('Now measure the requested circumference');
});
