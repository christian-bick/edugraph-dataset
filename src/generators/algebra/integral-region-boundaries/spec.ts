import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [[[Area.AreaIntegration], 'area'], [[Area.DiskWasherIntegration, Area.SolidOfRevolution], 'volume']] as const;
export const spec: GeneratorSpec = {generatorId: 'integral-region-boundaries', generalLabels: [Area.DefiniteIntegral]};
export const IntegralRegionBoundariesGeneratorSchema = {
    profile: [profiles.flatMap(([labels]) => labels), selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type IntegralRegionBoundariesGeneratorConfig = ConfigFromSchema<typeof IntegralRegionBoundariesGeneratorSchema>;
