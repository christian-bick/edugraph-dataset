import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const dimensions = [[[Area.Quadrilateral, Scope.TwoDimensional], 2], [[Area.Prism, Scope.ThreeDimensional], 3]] as const;
const profiles = [[[Area.LinearCombination], 'recover'], [[Area.ParallelismRelation, Area.ScalarVectorMultiplication], 'parallel'],
    [[Area.PerpendicularityRelation, Area.DotProduct], 'perpendicular']] as const;
export const spec: GeneratorSpec = {generatorId: 'vector-bounded-figures', generalLabels: [Area.VectorComponents]};
export const VectorBoundedFiguresGeneratorSchema = {
    dimension: [dimensions.flatMap(([labels]) => labels), selectExactLabelSetMap(dimensions), dimensions.map(([labels]) => labels)],
    profile: [profiles.flatMap(([labels]) => labels), selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type VectorBoundedFiguresGeneratorConfig = ConfigFromSchema<typeof VectorBoundedFiguresGeneratorSchema>;
