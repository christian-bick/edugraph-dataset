import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [[[Area.ComplexModulus, Area.CoordinateDistance, Area.Subtraction], 'distance', 1],
    [[Area.MidpointCalculation], 'midpoint', 1]] as const;
const distinctions = [Area.CoordinateDistance, Area.MidpointCalculation];
export const spec: GeneratorSpec = {
    generatorId: 'complex-plane-segments',
    generalLabels: [Area.ComplexPlane, Scope.ComplexNumbers],
    compatibility: [{id: 'preserve-quantity-evidence',
        dependencies: distinctions.flatMap(label => [{scope: 'target' as const, label}, {scope: 'generator' as const, label}]),
        predicate: context => distinctions.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const ComplexPlaneSegmentsGeneratorSchema = {
    quantity: [[...new Set(profiles.flatMap<string>(([labels]) => labels))], selectWeightedLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type ComplexPlaneSegmentsGeneratorConfig = ConfigFromSchema<typeof ComplexPlaneSegmentsGeneratorSchema>;
