import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [[[], 'rectangular', 1],
    [[Area.ComplexPolarNotation], 'polar', 1],
    [[Area.ComplexPolarNotation, Area.PolarCoordinateRepresentation], 'projections', 1]] as const;
const distinctions = [Area.ComplexPolarNotation, Area.PolarCoordinateRepresentation];
export const spec: GeneratorSpec = {
    generatorId: 'complex-plane-coordinates',
    generalLabels: [Area.ComplexPlane, Scope.ComplexNumbers],
    compatibility: [{id: 'preserve-form-evidence',
        dependencies: distinctions.flatMap(label => [{scope: 'target' as const, label}, {scope: 'generator' as const, label}]),
        predicate: context => distinctions.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const ComplexPlaneCoordinatesGeneratorSchema = {
    form: [[...new Set(profiles.flatMap<string>(([labels]) => labels))], selectWeightedLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type ComplexPlaneCoordinatesGeneratorConfig = ConfigFromSchema<typeof ComplexPlaneCoordinatesGeneratorSchema>;
