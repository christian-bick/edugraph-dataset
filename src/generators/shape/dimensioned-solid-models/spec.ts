import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {targetLabelRule} from '../../compatibility-rules.ts';

const families = [
    [[Area.Prism], 'prism'],
    [[Area.Pyramid], 'pyramid']
] as const;
const choices = families.map(([labels]) => labels);
const familyLabels = choices.flat();
export const spec: GeneratorSpec = {
    generatorId: 'dimensioned-solid-models',
    generalLabels: [Scope.ThreeDimensional],
    compatibility: [targetLabelRule('explicit-dimensioned-solid-family', familyLabels, has => familyLabels.some(has))]
};
export const DimensionedSolidModelsGeneratorSchema = {
    family: [familyLabels, selectExactLabelSetMap(families), choices]
} as const;
export type DimensionedSolidModelsGeneratorConfig = ConfigFromSchema<typeof DimensionedSolidModelsGeneratorSchema>;
