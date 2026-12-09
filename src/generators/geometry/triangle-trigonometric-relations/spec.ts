import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const laws = [
    [[Area.TriangleSineAreaFormula, Area.PerpendicularityRelation, Area.Sine], 'area'],
    [[Area.LawOfSines], 'sines'],
    [[Area.LawOfCosines], 'cosines']
] as const;
const triangles = [[[], 'any'], [[Area.AcuteTriangle], 'acute'],
    [[Area.RightTriangle], 'right'], [[Area.ObtuseTriangle], 'obtuse']] as const;
const unknowns = [[[], 'any'], [[Area.AngleCalculation], 'angle'], [[Area.LengthCalculation], 'length']] as const;
const triangleClaims = [Area.AcuteTriangle, Area.RightTriangle, Area.ObtuseTriangle, Area.AngleCalculation, Area.LengthCalculation];

export const spec: GeneratorSpec = {
    generatorId: 'triangle-trigonometric-relations',
    generalLabels: [],
    compatibility: [{
        id: 'preserve-triangle-and-measurement',
        dependencies: triangleClaims.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => triangleClaims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const TriangleTrigonometricRelationsGeneratorSchema = {
    law: [laws.flatMap(([labels]) => [...labels]), selectExactLabelSetMap(laws), laws.map(([labels]) => labels)],
    triangle: [triangles.flatMap(([labels]) => [...labels]), selectExactLabelSetMap(triangles), triangles.map(([labels]) => labels)],
    unknown: [unknowns.flatMap(([labels]) => [...labels]), selectExactLabelSetMap(unknowns), unknowns.map(([labels]) => labels)]
} as const;
export type TriangleTrigonometricRelationsGeneratorConfig = ConfigFromSchema<typeof TriangleTrigonometricRelationsGeneratorSchema>;
