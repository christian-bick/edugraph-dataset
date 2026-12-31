import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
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

const choices = profiles.map(({labels, value, mass}) => [labels, value, mass] as const);
const alternatives = profiles.map(({labels}) => labels);
export const FractionProductsGeneratorSchema = {
    numberProfile: [[...new Set(alternatives.flat())], selectWeightedLabelSetMap(choices, {
        restrictions: productNumberRestrictions('derivation')
    }), alternatives]
} as const;
export type FractionProductsGeneratorConfig = ConfigFromSchema<typeof FractionProductsGeneratorSchema>;
