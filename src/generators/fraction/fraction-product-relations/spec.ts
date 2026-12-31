import {Area, Scope} from 'edugraph-ts';
import {weightedNumberField} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {originalProductOperandForm, productNumberRestrictions, productNumberProfiles} from '../fraction-product-number-profiles.ts';

const profiles = productNumberProfiles.relation;
export const admittedPartitions = profiles.map(({value}) => value);

export const spec: GeneratorSpec = {
    generatorId: 'fraction-product-relations',
    generalLabels: [Area.Multiplication, Scope.NumbersWithoutNegatives, Scope.TwoOperands],
    compatibility: [originalProductOperandForm]
};

export const FractionProductRelationsGeneratorSchema = {
    numberProfile: weightedNumberField(profiles, productNumberRestrictions('relation'))
} as const;
export type FractionProductRelationsGeneratorConfig = ConfigFromSchema<typeof FractionProductRelationsGeneratorSchema>;
