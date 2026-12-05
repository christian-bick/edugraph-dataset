import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'signed-distributive-products',
    generalLabels: [
        Area.DistributiveLaw, Area.Multiplication, Area.Addition, Area.RulesOfSigns,
        Scope.RationalNumbers, Scope.NumbersWithNegatives, Scope.NumbersWithZero, Scope.NumbersSmaller5,
        Scope.ThreeOperands, Scope.FourOperands
    ]
};

export const SignedDistributiveProductsGeneratorSchema = {} as const;
export type SignedDistributiveProductsGeneratorConfig = ConfigFromSchema<typeof SignedDistributiveProductsGeneratorSchema>;
