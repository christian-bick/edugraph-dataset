import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import generator from './generator.ts';
import {spec} from './spec.ts';

const displays = [
    {labels: [Area.CoordinateAxes, Scope.CartesianCoordinateSystem], display: 'coordinate-axis'},
    {labels: [Area.FrequencyDistribution, Scope.BarGraph], display: 'bar-graph'}
] as const;
const features = [
    {label: Scope.StepMagnitude, feature: 'increment'},
    {label: Area.DisplayReferenceValue, feature: 'reference'}
] as const;

it.each(displays.flatMap(display => features.map(feature => ({...display, ...feature}))))(
    'resolves $feature on a $display from its owned labels', ({labels, display, label, feature}) => {
        const selected = [...labels, label];
        const stub = generateWithLabels(generator, selected, spec);
        expect(stub?.data).toMatchObject({display, feature});
        expect(new Set(stub?.labels)).toEqual(new Set(selected));
    }
);

it('resolves the full frequency-bar and integer reference request without making it a legacy fallback', () => {
    const labels = [Area.FrequencyDistribution, Scope.BarGraph, Area.DisplayReferenceValue];
    const legacy = generateWithLabels(generator, labels);
    expect(legacy?.data.truncatedReference).toBeUndefined();
    const paired = generateWithLabels(generator, [...labels, Scope.IntegerNumbers]);
    expect(paired?.labels).toContain(Scope.IntegerNumbers);
    expect(paired?.data.truncatedReference).toBeGreaterThan(0);
});
