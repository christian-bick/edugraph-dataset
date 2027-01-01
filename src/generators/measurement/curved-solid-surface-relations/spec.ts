import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.RightCircularCylinder, Area.CircumferenceCalculation], 'cylinder'],
    [[Area.RightCircularCone, Area.Equation], 'cone'],
    [[Area.Sphere, Area.Equation], 'sphere']
] as const;
const choices = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'curved-solid-surface-relations',
    generalLabels: [Area.SurfaceAreaCalculation, Area.Pi]
};

export const CurvedSolidSurfaceRelationsGeneratorSchema = {
    solid: [[...new Set(choices.flat())], selectExactLabelSetMap(profiles), choices]
} as const;

export type CurvedSolidSurfaceRelationsGeneratorConfig = ConfigFromSchema<typeof CurvedSolidSurfaceRelationsGeneratorSchema>;
