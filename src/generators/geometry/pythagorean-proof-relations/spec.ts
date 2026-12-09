import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../lib/target-policies.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const alternatives = [
    [[Area.ShapeDecomposition, Area.AreaCalculation], 'forward'],
    [[Area.SSSTriangleCongruence], 'converse'],
    [[Area.AATriangleSimilarity], 'altitude']
] as const;
const labels = [...new Set(alternatives.flatMap(([capabilities]) => [...capabilities]))];
export const spec: GeneratorSpec = {
    generatorId: 'pythagorean-proof-relations',
    generalLabels: [Area.PythagoreanTheorem],
    compatibility: [requireTargetLabels('pythagorean-theorem-obligation', [Area.PythagoreanTheorem])]
};
export const PythagoreanProofRelationsGeneratorSchema = {
    direction: [labels, selectExactLabelSetMap(alternatives), alternatives.map(([capabilities]) => capabilities)]
} as const;
export type PythagoreanProofRelationsGeneratorConfig = ConfigFromSchema<typeof PythagoreanProofRelationsGeneratorSchema>;
