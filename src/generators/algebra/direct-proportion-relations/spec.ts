import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {withLabelChoices, type ConfigFromSchema} from '../../../types/schema.ts';

const directRelation = [Area.DirectProportionalDependence] as const;
const signedRelation = [Area.DirectProportionalDependence, Area.Slope] as const;
const relations = [[directRelation, 'direct-proportion'], [signedRelation, 'signed-proportional-line']] as const;
const alternatives = relations.map(([labels]) => labels);
// The signed coordinate witness is needed for plotting a line or interpreting its slope.
// The elementary rate and point-reading targets retain their original domain.
const resolveRelations = withLabelChoices(selectExactLabelSetMap(relations), {
    kind: 'alternatives',
    relation: 'capability',
    alternatives,
    restrictions: [
        {whenAll: [Area.LineGraphing], alternatives: [signedRelation]},
        {whenAll: [Area.Slope], alternatives: [signedRelation]},
        {whenNone: [Area.LineGraphing, Area.Slope], alternatives: [directRelation]}
    ]
});

export const spec: GeneratorSpec = {generatorId: 'direct-proportion-relations', generalLabels: [Area.NumericFunction, Area.Equation]};
export const DirectProportionRelationsGeneratorSchema = {
    relations: [signedRelation, resolveRelations, alternatives]
} as const;
export type DirectProportionRelationsGeneratorConfig = ConfigFromSchema<typeof DirectProportionRelationsGeneratorSchema>;
