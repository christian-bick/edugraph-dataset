import {Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../lib/target-policies.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const TrapezoidAreaDecompositionGeneratorSchema = {} as const;
export type TrapezoidAreaDecompositionGeneratorConfig = ConfigFromSchema<typeof TrapezoidAreaDecompositionGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'trapezoid-area-decomposition',
    generalLabels: [Area.Trapezoid, Area.ParallelismRelation, Area.ShapeDecomposition, Area.AreaCalculation, Area.Addition],
    compatibility: [requireTargetLabels('parallel-trapezoid-area', [Area.Trapezoid, Area.ParallelismRelation, Area.Addition])]
};
