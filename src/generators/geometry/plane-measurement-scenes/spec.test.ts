import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {PlaneMeasurementScenesGeneratorSchema as schema} from './spec.ts';

it.each([
    [[Area.AreaCalculation, Area.Rectangle], {figure: 'rectangle', goal: 'region'}],
    [[Area.AreaCalculation, Area.Triangle], {figure: 'triangle', goal: 'region'}],
    [[Area.AreaCalculation, Area.Circle], {figure: 'circle', goal: 'region'}],
    [[Area.PerimeterCalculation, Area.Rectangle], {figure: 'rectangle', goal: 'boundary'}],
    [[Area.PerimeterCalculation, Area.Triangle], {figure: 'triangle', goal: 'boundary'}],
    [[Area.CircumferenceCalculation, Area.Circle], {figure: 'circle', goal: 'boundary'}]
] as const)('selects one measurement profile for %s', (labels, scene) => {
    const [domain] = normalizeSchemaChoices(schema, labels, 'generator');
    expect(domain?.alternatives).toHaveLength(1);
    expect(resolveSchemaChoices(schema, labels, {scene: domain!.alternatives[0]!.labels}).config).toEqual({scene});
});
