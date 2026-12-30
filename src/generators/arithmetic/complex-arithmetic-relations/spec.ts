import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.Addition], 'add'], [[Area.Subtraction], 'subtract'],
    [[Area.Multiplication, Area.DistributiveLaw, Area.ComplexNumberStructure], 'multiply']
] as const;
export const spec: GeneratorSpec = {
    generatorId: 'complex-arithmetic-relations',
    // Both displayed binomials contain a real coefficient, a non-unit imaginary coefficient and i.
    // The six primitive operand occurrences exceed the last exact count.
    generalLabels: [Scope.ComplexNumbers, Area.CommutativeLaw, Area.AssociativeLaw, Scope.MultipleOperands,
        Scope.NumbersWithNegatives, Scope.NumbersWithoutZero]
};
export const ComplexArithmeticRelationsGeneratorSchema = {
    operation: [profiles.flatMap<string>(([labels]) => labels), selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type ComplexArithmeticRelationsGeneratorConfig = ConfigFromSchema<typeof ComplexArithmeticRelationsGeneratorSchema>;
