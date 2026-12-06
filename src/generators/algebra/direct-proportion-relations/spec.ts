import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const directRelation = [Area.DirectProportionalDependence] as const;
const relations = [[directRelation, 'direct-proportion']] as const;

export const spec: GeneratorSpec = {generatorId: 'direct-proportion-relations', generalLabels: [Area.NumericFunction, Area.Equation]};
export const DirectProportionRelationsGeneratorSchema = {
    relations: [directRelation, selectExactLabelSetMap(relations), [directRelation]]
} as const;
export type DirectProportionRelationsGeneratorConfig = ConfigFromSchema<typeof DirectProportionRelationsGeneratorSchema>;
