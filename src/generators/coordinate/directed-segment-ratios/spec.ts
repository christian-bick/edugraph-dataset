import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'directed-segment-ratios',
    generalLabels: [Area.LineSegment, Area.OrderedCoordinatePair, Area.ProportionalScaling, Scope.ProportionalShares, Scope.CartesianCoordinateSystem]
};
export const DirectedSegmentRatiosGeneratorSchema = {} as const;
export type DirectedSegmentRatiosGeneratorConfig = ConfigFromSchema<typeof DirectedSegmentRatiosGeneratorSchema>;
