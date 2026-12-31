import {Area, Scope} from 'edugraph-ts';
import {weightedNumberField} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {scaleNumberRestrictions, scaleNumberProfiles} from '../fraction-scale-number-profiles.ts';

const profiles = scaleNumberProfiles.analogy;
export const admittedPartitions = profiles.map(({value}) => value);

export const spec: GeneratorSpec = {
    generatorId: 'fraction-scaling',
    generalLabels: [Area.ProportionalScaling, Area.Multiplication, Scope.TwoOperands]
};

export const FractionScalingGeneratorSchema = {
    numberProfile: weightedNumberField(profiles, scaleNumberRestrictions('analogy'))
} as const;
export type FractionScalingGeneratorConfig = ConfigFromSchema<typeof FractionScalingGeneratorSchema>;
