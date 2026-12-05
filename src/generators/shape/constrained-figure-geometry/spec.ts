import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const forms = [
    [[Area.Triangle, Scope.ProvidedMeasurement], 'triangle'],
    [[Area.Polygon, Area.ParallelismRelation], 'right-trapezoid'],
    [[Area.Circle, Scope.ProvidedMeasurement], 'circle']
] as const;

export const ConstrainedFigureGeometryGeneratorSchema = {
    form: [[Area.Triangle, Area.Polygon, Area.ParallelismRelation, Area.Circle, Scope.ProvidedMeasurement],
        selectExactLabelSetMap(forms), forms.map(([labels]) => labels)]
} as const;
export type ConstrainedFigureGeometryGeneratorConfig = ConfigFromSchema<typeof ConstrainedFigureGeometryGeneratorSchema>;

export const spec: GeneratorSpec = {generatorId: 'constrained-figure-geometry', generalLabels: []};
