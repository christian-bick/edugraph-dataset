import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.LengthCalculation], 'length'],
    [[Area.AreaCalculation], 'area'],
    [[Area.ShapeResizingConservation], 'reproduce']
] as const;

export const spec: GeneratorSpec = {
    generatorId: 'scale-drawing-figures',
    generalLabels: [Area.SimilarityRelation, Area.ProportionalScaling]
};
export const ScaleDrawingFiguresGeneratorSchema = {
    profile: [profiles.flatMap<string>(([labels]) => labels), selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type ScaleDrawingFiguresGeneratorConfig = ConfigFromSchema<typeof ScaleDrawingFiguresGeneratorSchema>;
