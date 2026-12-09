import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.MatrixRepresentationOfLinearMap, Area.FunctionCorrespondence], 'map'],
    [[Area.DeterminantScaling, Area.MatrixDeterminant], 'area']
] as const;
const labels = profiles.map(([variant]) => variant);

export const spec: GeneratorSpec = {generatorId: 'plane-matrix-map', generalLabels: [Scope.TwoDimensional]};
export const PlaneMatrixMapGeneratorSchema = {
    profile: [[...new Set(labels.flat())], selectExactLabelSetMap(profiles), labels]
} as const;
export type PlaneMatrixMapGeneratorConfig = ConfigFromSchema<typeof PlaneMatrixMapGeneratorSchema>;
