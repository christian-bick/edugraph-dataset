import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.VolumeCalculation, Area.AreaCalculation, Area.Triangle], 'triangle-volume'],
    [[Area.VolumeCalculation, Area.AreaCalculation, Area.Trapezoid], 'trapezoid-volume'],
    [[Area.SurfaceAreaCalculation, Area.ShapeDecomposition, Area.Addition, Area.Trapezoid], 'trapezoid-surface']
] as const;

export const spec: GeneratorSpec = {
    generatorId: 'right-prism-measures', generalLabels: [Area.Prism]
};
export const RightPrismMeasuresGeneratorSchema = {
    profile: [[...new Set(profiles.flatMap<string>(([labels]) => labels))], selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type RightPrismMeasuresGeneratorConfig = ConfigFromSchema<typeof RightPrismMeasuresGeneratorSchema>;
