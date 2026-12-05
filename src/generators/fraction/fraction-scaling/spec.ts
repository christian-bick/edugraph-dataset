import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {scaleNumberRestrictions, scaleNumberProfiles} from '../fraction-scale-number-profiles.ts';

const profiles = scaleNumberProfiles.analogy;
export const admittedPartitions = profiles.map(({value}) => value);

export const spec: GeneratorSpec = {
    generatorId: 'fraction-scaling',
    generalLabels: [Area.ProportionalScaling, Area.Multiplication, Scope.TwoOperands]
};

const choices = profiles.map(({labels, value, mass}) => [labels, value, mass] as const);
const alternatives = profiles.map(({labels}) => labels);
export const FractionScalingGeneratorSchema = {
    numberProfile: [[...new Set(alternatives.flat())], selectWeightedLabelSetMap(choices, {
        restrictions: scaleNumberRestrictions('analogy')
    }), alternatives]
} as const;
export type FractionScalingGeneratorConfig = ConfigFromSchema<typeof FractionScalingGeneratorSchema>;
