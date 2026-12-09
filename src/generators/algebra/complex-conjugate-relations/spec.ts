import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [[[], 'conjugate'], [[Area.ComplexModulus], 'modulus'], [[Area.Division], 'quotient']] as const;
const labels = profiles.map(([variant]) => variant);

export const spec: GeneratorSpec = {
    generatorId: 'complex-conjugate-relations',
    generalLabels: [Area.ComplexConjugation, Scope.ComplexNumbers],
    compatibility: [{
        id: 'preserve-conjugate-calculation',
        dependencies: [Area.ComplexModulus, Area.Division].flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => [Area.ComplexModulus, Area.Division].every(label =>
            context.exact('target', label) === context.exact('generator', label))
    }]
};
export const ComplexConjugateRelationsGeneratorSchema = {
    operation: [[Area.ComplexModulus, Area.Division], selectExactLabelSetMap(profiles), labels]
} as const;
export type ComplexConjugateRelationsGeneratorConfig = ConfigFromSchema<typeof ComplexConjugateRelationsGeneratorSchema>;
