import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.RectangularPrism, Area.Pyramid, Scope.IntegerNumbers], 'prism-pyramid'],
    [[Area.RectangularPrism, Area.RightCircularCylinder, Area.Pi, Scope.RealNumbers], 'prism-cylinder'],
    [[Area.RightCircularCylinder, Area.RightCircularCone, Area.Pi, Scope.RealNumbers], 'cylinder-cone'],
    [[Area.RightCircularCylinder, Area.Sphere, Area.Pi, Scope.RealNumbers], 'cylinder-caps']
] as const;
const choices = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'mixed-solid-assemblies',
    generalLabels: [Area.Addition, Area.ShapeDecomposition, Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero, Scope.NumbersSmaller10000, Scope.MultipleOperands, Scope.Base10]
};

export const MixedSolidAssembliesGeneratorSchema = {
    shape: [[...new Set(choices.flat())], selectExactLabelSetMap(profiles), choices]
} as const;
export type MixedSolidAssembliesGeneratorConfig = ConfigFromSchema<typeof MixedSolidAssembliesGeneratorSchema>;
