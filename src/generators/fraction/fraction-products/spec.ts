import {Area, Scope} from 'edugraph-ts';
import {weightedNumberField} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {originalProductOperandForm, productNumberRestrictions, productNumberProfiles} from '../fraction-product-number-profiles.ts';

const profiles = productNumberProfiles.derivation;
export const admittedPartitions = profiles.map(({value}) => value);

export const spec: GeneratorSpec = {
    generatorId: 'fraction-products',
    generalLabels: [Area.Multiplication, Area.Division, Scope.NumbersWithoutNegatives, Scope.TwoOperands,
        Scope.IntegerDivisor, Scope.SingleDigitDivisor],
    compatibility: [originalProductOperandForm]
};

export const FractionProductsGeneratorSchema = {
    numberProfile: weightedNumberField(profiles, productNumberRestrictions('derivation'))
} as const;
export type FractionProductsGeneratorConfig = ConfigFromSchema<typeof FractionProductsGeneratorSchema>;
