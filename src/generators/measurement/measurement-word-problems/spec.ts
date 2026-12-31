import {Scope} from 'edugraph-ts';
import {resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {
    measurementFractionAreas,
    measurementFractionRowsFor,
    measurementNumberChoicesFor,
    measurementNumberProfiles
} from './fraction-profiles.ts';
import {
    measurementWordProblemOperandDigitChoices,
    measurementWordProblemOperationChoices,
    resolveMeasurementWordProblemOperation
} from './operation-labels.ts';
import {
    measurementRangeChoices,
    measurementRangeContext,
    measurementRangeLabels,
    permitsMeasurementRange,
    permitsMeasurementDigits,
    resolveMeasurementOperandDigits,
    resolveMeasurementRange
} from './range-profile.ts';

export const measurementWordProblemKinds = [
    Scope.MeterScale,
    Scope.HourIntervals,
    Scope.LiquidVolumes,
    Scope.KilogramScale,
    Scope.Dollar
] as const;

export const measurementWordProblemNumberKinds = [...new Set(measurementNumberProfiles.flatMap(([labels]) => labels))];
const chooseNumberProfile = selectWeightedLabelSetMap(measurementNumberProfiles, {
    restrictions: measurementFractionAreas.map(([area, operation]) => ({
        whenAll: [area],
        alternatives: measurementNumberChoicesFor(operation)
    }))
});
const resolveNumberProfile = withLabelChoices(exactResolver((labels: string[]) =>
    labels.some(label => measurementWordProblemNumberKinds.includes(label)) ? chooseNumberProfile(labels) : 'integer' as const), {
    ...chooseNumberProfile.labelChoices!, kind: 'alternatives',
    defaults: [{labels: [Scope.IntegerNumbers]}]
});

const rangeContext = [...measurementRangeLabels, ...measurementRangeContext];
const fractionContext = [...measurementWordProblemNumberKinds, ...measurementFractionAreas.map(([area]) => area)];

export const spec: GeneratorSpec = {
    generatorId: 'measurement-word-problems',
    generalLabels: [
        Scope.SingleStep,
        Scope.TwoOperands,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero
    ],
    compatibility: [
        generatorLabelRule('measurement-operand-digits', measurementRangeContext,
            selected => permitsMeasurementDigits(measurementRangeContext.filter(selected))),
        generatorLabelRule('measurement-canonical-range', rangeContext, selected => {
            const labels = rangeContext.filter(selected);
            const range = resolveCanonicalRangeFromLabels(labels);
            return range !== undefined && permitsMeasurementRange(labels, range);
        }),
        generatorLabelRule('measurement-fraction-profile', fractionContext, selected => {
            if (!selected(Scope.FractionNumbers)) return true;
            const operation = measurementFractionAreas.find(([label]) => selected(label))?.[1];
            const labels = measurementWordProblemNumberKinds.filter(selected).sort();
            return operation !== undefined && measurementFractionRowsFor(operation, {kind: 'fraction', labels}).length > 0;
        })
    ]
};

export const MeasurementWordProblemsGeneratorSchema = {
    measurementKind: [
        [
            Scope.VolumeMeasurement,
            Scope.LiquidVolumes,
            Scope.Dollar,
            Scope.MeterScale,
            Scope.HourIntervals,
            Scope.LiterScale,
            Scope.KilogramScale
        ],
        selectExactLabelSetMap([
            [[Scope.MeterScale], 'length'],
            [[Scope.HourIntervals], 'time'],
            [[Scope.LiquidVolumes, Scope.VolumeMeasurement, Scope.LiterScale], 'liquid-volume'],
            [[Scope.KilogramScale], 'weight'],
            [[Scope.Dollar], 'money']
        ]),
        [
            [Scope.MeterScale],
            [Scope.HourIntervals],
            [Scope.LiquidVolumes, Scope.VolumeMeasurement, Scope.LiterScale],
            [Scope.KilogramScale],
            [Scope.Dollar]
        ]
    ],
    numberKind: [
        measurementWordProblemNumberKinds,
        resolveNumberProfile,
        measurementNumberProfiles.map(([labels]) => labels)
    ],
    operation: [
        [...new Set(measurementWordProblemOperationChoices.flat())],
        resolveMeasurementWordProblemOperation,
        measurementWordProblemOperationChoices
    ],
    operandDigits: [
        [...new Set(measurementWordProblemOperandDigitChoices.flat())],
        resolveMeasurementOperandDigits,
        measurementWordProblemOperandDigitChoices
    ],
    range: [
        measurementRangeLabels,
        resolveMeasurementRange,
        measurementRangeChoices
    ]
} as const;

type PlannedConfig = ConfigFromSchema<typeof MeasurementWordProblemsGeneratorSchema>;
export type MeasurementWordProblemsGeneratorConfig = Omit<PlannedConfig, 'numberKind'> & {
    numberKind?: PlannedConfig['numberKind'] | 'fraction';
};
