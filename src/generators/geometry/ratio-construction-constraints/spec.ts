import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const ratios = [[[Area.Sine], 'sine'], [[Area.Cosine], 'cosine'], [[Area.Tangent], 'tangent']] as const;
const choices = ratios.map(([labels]) => labels);
export const spec: GeneratorSpec = {
    generatorId: 'ratio-construction-constraints', generalLabels: [Area.RightTriangle, Scope.CentimeterScale]
};
export const RatioConstructionConstraintsGeneratorSchema = {
    ratio: [choices.flat(), selectExactLabelSetMap(ratios), choices]
} as const;
export type RatioConstructionConstraintsGeneratorConfig = ConfigFromSchema<typeof RatioConstructionConstraintsGeneratorSchema>;
