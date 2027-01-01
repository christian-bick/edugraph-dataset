import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {conversionRangeChoices, conversionRangeContext, conversionRangeLabels, mixedMeasureContext, numericProfileFallbacks,
    permitsConversionValueRange, resolveConversionValueRange, resolveNumericProfile} from './range-profile.ts';
import {explicitNumericPairExtension, numericConversionUnitPairSchema} from './unit-pair-profile.ts';

export const spec: GeneratorSpec = {
    generatorId: 'measurement-conversion-values',
    generalLabels: [Area.UnitScaleRelation, Scope.MultipleFramesOfReference, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero],
    compatibility: [
        explicitNumericPairExtension,
        {
            id: 'conversion-canonical-range',
            dependencies: [
                ...[...new Set([...conversionRangeLabels, ...conversionRangeContext])].map(label =>
                    ({scope: 'generator' as const, label})),
                {scope: 'target', label: mixedMeasureContext}
            ],
            predicate: selected => {
                const labels = [...conversionRangeLabels, ...conversionRangeContext].filter(label => selected.exact('generator', label));
                if (selected.exact('target', mixedMeasureContext)) labels.push(mixedMeasureContext);
                const range = resolveCanonicalRangeFromLabels(labels);
                return range !== undefined && permitsConversionValueRange(labels, range);
            }
        }
    ]
};

export const MeasurementConversionValuesGeneratorSchema = {
    unitPair: numericConversionUnitPairSchema,
    numericProfile: [
        [Scope.IntegerNumbers, Scope.DecimalNumbers],
        resolveNumericProfile,
        numericProfileFallbacks
    ],
    range: [conversionRangeLabels, resolveConversionValueRange, conversionRangeChoices]
} as const;

export type MeasurementConversionValuesGeneratorConfig = ConfigFromSchema<
    typeof MeasurementConversionValuesGeneratorSchema
>;
