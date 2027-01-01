import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {SolidMeasurementScenesGenerator} from '../../../generators/geometry/solid-measurement-scenes/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {SolidMeasurementSceneProblem} from '../../../types/solid-measurement-scene.ts';
import {MeasureDigitalProcedureCore} from './measure-digital-procedure/view.tsx';
import {initialSolidMeasurement, solidMeasurementReading, solidMeasureName, solidReferences,
    updateSolidMeasurement} from './solid-measurement-workspace.ts';

const generator = new SolidMeasurementScenesGenerator();
const figures = ['rectangular-prism', 'square-pyramid', 'cylinder', 'cone', 'sphere'] as const;
const cases = figures.flatMap(figure => (['surface', 'interior'] as const).map(goal => [figure, goal] as const));

function render(data: SolidMeasurementSceneProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<MeasureDigitalProcedureCore payload={{viewId: 'measure-digital-procedure',
        problem: {type: 'measurement', data, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it.each(cases)('constructs the %s and records its %s after using the correct objects and tools', (figure, goal) => {
    setSeed(12);
    const {data} = generator.generate({scene: {figure, goal}});
    const question = render(data, false);
    const solution = render(data, true);
    expect(question).toContain(`Measure the ${solidMeasureName(goal)}`);
    expect(question).toContain('Solid geometry tool commands');
    expect(question).not.toContain('<button');
    expect(question).not.toContain('data-role="constructed-solid"');
    expect(question).not.toContain('data-role="measurement-step"');
    expect(solution).toContain('data-role="constructed-solid"');
    expect(solution.match(/data-role="measurement-step"/g)).toHaveLength(4);
    expect(solution).toContain('data-role="solid-measurement-distinction"');
    expect(solution).toContain('bg-emerald-50');
    expect(solution).toContain(goal === 'surface' ? 'cm²' : 'cm³');
    expect(solution.includes('data-role="interior-section"')).toBe(goal === 'interior');
    expect(solution.includes('π')).toBe(['cylinder', 'cone', 'sphere'].includes(figure));

    const initial = initialSolidMeasurement(data, false);
    const command = {kind: 'construct', figure} as const;
    expect(updateSolidMeasurement(data, initial, command).constructed).toBe(false);
    const references = solidReferences(data.geometry).reduce((state, reference) =>
        updateSolidMeasurement(data, state, {kind: 'reference', reference}), initial);
    const constructed = updateSolidMeasurement(data, references, command);
    expect(constructed.constructed).toBe(true);
    const selected = updateSolidMeasurement(data, constructed, {kind: 'select', object: goal});
    expect(updateSolidMeasurement(data, selected, {kind: 'measure', object: goal}).record).toHaveLength(2);
    const dimensions = updateSolidMeasurement(data, selected, {kind: 'dimensions'});
    const complete = updateSolidMeasurement(data, dimensions, {kind: 'measure', object: goal});
    expect(complete.record).toEqual(initialSolidMeasurement(data, true).record);
    expect(complete.record.at(-1)).toEqual(solidMeasurementReading(data, goal));
    expect(updateSolidMeasurement(data, complete, {kind: 'reset'})).toEqual(initial);
});

it('keeps slant height and perpendicular height distinct in the record', () => {
    setSeed(7);
    const {data} = generator.generate({scene: {figure: 'cone', goal: 'surface'}});
    const surface = initialSolidMeasurement(data, true).record;
    const volume = initialSolidMeasurement({...data, goal: 'interior'}, true).record;
    expect(surface[2]?.objects).toContain('slant height');
    expect(volume[2]?.objects).toContain('perpendicular height');
});

it('rejects reverse construction order, a wrong solid and inconsistent measures', () => {
    setSeed(9);
    const {data} = generator.generate({scene: {figure: 'sphere', goal: 'interior'}});
    const initial = initialSolidMeasurement(data, false);
    const reverse = [...solidReferences(data.geometry)].reverse().reduce((state, reference) =>
        updateSolidMeasurement(data, state, {kind: 'reference', reference}), initial);
    expect(updateSolidMeasurement(data, reverse, {kind: 'construct', figure: 'sphere'}).feedback).toContain('center first');
    expect(updateSolidMeasurement(data, reverse, {kind: 'construct', figure: 'cone'}).constructed).toBe(false);
    expect(() => render({...data, measures: {...data.measures, interior: {numerator: 7, denominator: 3}}}, true))
        .toThrow('exact constructible plane figure or solid');
});
