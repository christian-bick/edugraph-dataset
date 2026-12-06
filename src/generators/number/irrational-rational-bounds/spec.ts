import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.NumericInequality, Scope.Less], 'less'],
    [[Area.NumericInequality, Scope.Greater], 'greater'],
    [[], 'location'],
    [[Area.ArithmeticExpression], 'expression']
] as const;

export const spec: GeneratorSpec = {
    generatorId: 'irrational-rational-bounds',
    generalLabels: [Area.NumericApproximation, Scope.IrrationalNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero]
};

export const IrrationalRationalBoundsGeneratorSchema = {
    profile: [[Area.NumericInequality, Scope.Less, Scope.Greater, Area.ArithmeticExpression],
        selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type IrrationalRationalBoundsGeneratorConfig = ConfigFromSchema<typeof IrrationalRationalBoundsGeneratorSchema>;
