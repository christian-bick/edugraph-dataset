import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [[[Area.Addition], 'add', 1],
    [[Area.Subtraction], 'subtract', 1],
    [[Area.ComplexConjugation], 'conjugate', 1],
    [[Area.Multiplication, Area.ComplexModulus, Area.ComplexArgument], 'multiply', 1],
    [[Area.Multiplication, Area.ComplexModulus, Area.ComplexArgument, Area.DeMoivreIdentity], 'power', 1]] as const;
const distinctions = [Area.DeMoivreIdentity];
export const spec: GeneratorSpec = {
    generatorId: 'complex-plane-operation-relations',
    generalLabels: [Area.ComplexPlane, Area.ComplexArithmeticGeometry, Scope.ComplexNumbers],
    compatibility: [{id: 'preserve-operation-evidence',
        dependencies: distinctions.flatMap(label => [{scope: 'target' as const, label}, {scope: 'generator' as const, label}]),
        predicate: context => distinctions.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const ComplexPlaneOperationRelationsGeneratorSchema = {
    operation: [[...new Set(profiles.flatMap<string>(([labels]) => labels))], selectWeightedLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type ComplexPlaneOperationRelationsGeneratorConfig = ConfigFromSchema<typeof ComplexPlaneOperationRelationsGeneratorSchema>;
