import {Area, Scope} from 'edugraph-ts';
import {weightedNumberField} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {scaleNumberRestrictions, scaleNumberProfiles} from '../fraction-scale-number-profiles.ts';

const profiles = scaleNumberProfiles.comparison;
export const admittedPartitions = profiles.map(({value}) => value);

export const spec: GeneratorSpec = {
    generatorId: 'fraction-scale-relations',
    generalLabels: [Area.ProportionalScaling, Area.Multiplication, Scope.TwoOperands]
};

export const FractionScaleRelationsGeneratorSchema = {
    numberProfile: weightedNumberField(profiles, scaleNumberRestrictions('comparison'))
} as const;
export type FractionScaleRelationsGeneratorConfig = ConfigFromSchema<typeof FractionScaleRelationsGeneratorSchema>;
