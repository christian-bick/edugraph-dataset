import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap, selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const facets = [
    [[Area.DecimalEquivalence, Area.DivisionStandardAlgorithm], 'long-division'],
    [[Area.RationalNumberCharacterization], 'decimal-behavior'],
    [[Area.DecimalEquivalence, Area.RationalNumberCharacterization], 'fraction-conversion']
] as const;
const signs = [[Scope.NumbersWithoutNegatives, 1], [Scope.NumbersWithNegatives, -1]] as const;

export const RationalDecimalExpansionsGeneratorSchema = {
    facet: [[...new Set(facets.flatMap(([labels]) => labels))], selectExactLabelSetMap(facets), facets.map(([labels]) => labels)],
    sign: [signs.map(([label]) => label), selectExactLabelMap(signs)]
} as const;
export type RationalDecimalExpansionsGeneratorConfig = ConfigFromSchema<typeof RationalDecimalExpansionsGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'rational-decimal-expansions',
    generalLabels: [Scope.RationalNumbers, Scope.Base10, Scope.NumbersWithZero, Scope.NumbersSmaller100, Scope.TwoOperands]
};
