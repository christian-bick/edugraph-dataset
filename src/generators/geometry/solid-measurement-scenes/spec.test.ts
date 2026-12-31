import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {SolidMeasurementScenesGeneratorSchema as schema} from './spec.ts';

const figures = [[Area.RectangularPrism, 'rectangular-prism'], [Area.Pyramid, 'square-pyramid'],
    [Area.RightCircularCylinder, 'cylinder'], [Area.RightCircularCone, 'cone'], [Area.Sphere, 'sphere']] as const;
const measures = [[Area.VolumeCalculation, 'interior'], [Area.SurfaceAreaCalculation, 'surface']] as const;

it.each(figures.flatMap(([area, figure]) => measures.map(([measure, goal]) => [[area, measure], {figure, goal}] as const)))
('resolves one declared solid measurement profile for %s', (labels, scene) => {
    const [domain] = normalizeSchemaChoices(schema, labels, 'generator');
    expect(domain?.alternatives).toHaveLength(1);
    expect(resolveSchemaChoices(schema, labels, {scene: domain!.alternatives[0]!.labels}).config).toEqual({scene});
});
