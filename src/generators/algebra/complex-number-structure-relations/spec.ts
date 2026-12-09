import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'complex-number-structure-relations',
    generalLabels: [Area.ComplexNumberStructure, Scope.ComplexNumbers]
};
export const ComplexNumberStructureRelationsGeneratorSchema = {} as const;
export type ComplexNumberStructureRelationsGeneratorConfig = ConfigFromSchema<typeof ComplexNumberStructureRelationsGeneratorSchema>;
