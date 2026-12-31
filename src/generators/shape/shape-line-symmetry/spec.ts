import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema, withLabelChoices} from '../../../types/schema.ts';

const reflectionAreas = [Area.Reflection, Area.SymmetryRelation] as const;
const profiles = [[[], 'catalog'], [reflectionAreas, 'fixed-and-reflected']] as const;
const choices = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'shape-line-symmetry',
    generalLabels: [Area.ShapeReflection, Scope.Foldable]
};

export const ShapeLineSymmetryGeneratorSchema = {
    profile: [reflectionAreas, withLabelChoices(selectExactLabelSetMap(profiles), {
        kind: 'alternatives',
        alternatives: choices,
        restrictions: reflectionAreas.map(label => ({whenNone: [label], alternatives: [[]]}))
    }), choices]
} as const;

export type ShapeLineSymmetryGeneratorConfig = ConfigFromSchema<
    typeof ShapeLineSymmetryGeneratorSchema
>;
