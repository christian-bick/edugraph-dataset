import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import {frames} from './range-profile.ts';

const alternatives = frames.map(([labels]) => labels);
// Preserve the explicitly requested role and kind. Coefficient specializes
// Factor, and symbolic integer literals alone cannot supply a rational frame.
const resolveFrame = selectWeightedLabelSetMap(frames, {
    restrictions: [Area.Factor, Scope.RationalNumbers].map(claim => ({
        whenAll: [claim], alternatives: alternatives.filter(labels => labels.includes(claim))
    }))
});
const powers = [[[], 'none'], [[Area.Exponentiation, Scope.IntegerExponent], 'allow-zero'],
    [[Area.Exponentiation, Scope.IntegerExponent, Scope.PositiveExponent], 'positive']] as const;

export const spec: GeneratorSpec = {
    generatorId: 'algebra-expressions',
    generalLabels: [],
    compatibility: [{
        id: 'algebra-power-substitution',
        description: 'Powered calculations belong to the substitution and precedence relation.',
        dependencies: [{scope: 'generator', label: Area.Exponentiation}, {scope: 'generator', label: Area.NumericSubstitution}],
        predicate: labels => !labels.has('generator', Area.Exponentiation) || labels.has('generator', Area.NumericSubstitution)
    }]
};

export const AlgebraExpressionsGeneratorSchema = {
    frame: [[...new Set(alternatives.flat())], resolveFrame, alternatives],
    power: [[Area.Exponentiation, Scope.IntegerExponent, Scope.PositiveExponent], selectExactLabelSetMap(powers), powers.map(([labels]) => labels)]
} as const;
export type AlgebraExpressionsGeneratorConfig = ConfigFromSchema<typeof AlgebraExpressionsGeneratorSchema>;
