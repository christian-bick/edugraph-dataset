import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'contextual-rounding',
    generalLabels: [Scope.Base10, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.NumbersSmaller1000]
};

const profiles = [
    [[Area.IntegerRounding, Scope.IntegerNumbers], 'integer'],
    [[Area.DecimalRounding, Scope.DecimalNumbers], 'decimal']
] as const;
const choices = profiles.map(([labels]) => labels);
export const ContextualRoundingGeneratorSchema = {
    profile: [choices.flat(), selectExactLabelSetMap(profiles), [profiles[0][0]]]
} as const;

export type ContextualRoundingGeneratorConfig = ConfigFromSchema<typeof ContextualRoundingGeneratorSchema>;
