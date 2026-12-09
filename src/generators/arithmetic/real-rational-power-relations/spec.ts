import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {powerProfiles} from './profiles.ts';

const profiles = powerProfiles.map(({labels}, index) => [labels, index] as const);
const alternatives = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'real-rational-power-relations',
    generalLabels: [Area.ExponentLaws, Area.RootIndex, Scope.FractionExponent, Scope.IntegerNumbers]
};

export const RealRationalPowerRelationsGeneratorSchema = {
    profile: [[...new Set(alternatives.flat())], selectExactLabelSetMap(profiles), alternatives]
} as const;
export type RealRationalPowerRelationsGeneratorConfig = ConfigFromSchema<typeof RealRationalPowerRelationsGeneratorSchema>;
