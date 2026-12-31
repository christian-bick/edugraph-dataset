import {Area, Scope} from 'edugraph-ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema} from '../../../types/schema.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {expandedCardinalityLabels, expandedRangeChoices, expandedRangeLabels,
    hasThreeTermRange, resolveExpandedCardinality, resolveExpandedRange} from './range-profile.ts';

export const spec: GeneratorSpec<typeof PlaceValueExpandedGeneratorSchema> = {
    generatorId: 'place-value-expanded',
    compatibility: [generatorLabelRule('expanded-form-cardinality-floor',
        [Scope.ThreeOperands, ...expandedRangeLabels], selected =>
            !selected(Scope.ThreeOperands) || hasThreeTermRange(selected))],
    generalLabels: [
        Area.PlaceValue,
        Area.Sum,
        Scope.IntegerNumbers,
        Scope.Base10,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero
    ]
};

export const PlaceValueExpandedGeneratorSchema = {
    operandCardinality: [expandedCardinalityLabels, resolveExpandedCardinality, expandedCardinalityLabels.map(label => [label])],
    range: [expandedRangeLabels, resolveExpandedRange, expandedRangeChoices]
} as const;

export type PlaceValueExpandedGeneratorConfig = ConfigFromSchema<typeof PlaceValueExpandedGeneratorSchema>;
