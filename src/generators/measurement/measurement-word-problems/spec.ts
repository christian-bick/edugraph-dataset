import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema, exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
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
    resolveMeasurementOperandDigits,
    resolveMeasurementRange
} from './range-profile.ts';
import {resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {measurementFractionAreas, measurementFractionMass, measurementFractionProfiles, measurementFractionRowsFor}
    from './fraction-profiles.ts';

export const measurementWordProblemKinds = [
    Scope.MeterScale,
    Scope.HourIntervals,
    Scope.LiquidVolumes,
    Scope.KilogramScale,
    Scope.Dollar
] as const;

const numberProfiles = [
    [[Scope.IntegerNumbers], 'integer', 1], [[Scope.DecimalNumbers], 'decimal', 1],
    ...measurementFractionProfiles.map(profile => [profile.labels, profile, measurementFractionMass(profile)] as const)
] as const;
export const measurementWordProblemNumberKinds = [...new Set(numberProfiles.flatMap(([labels]) => labels))];
const chooseNumberProfile = selectWeightedLabelSetMap(numberProfiles, {
    restrictions: measurementFractionAreas.map(([area, operation]) => ({
        whenAll: [area],
        alternatives: numberProfiles.filter(([, value]) =>
            typeof value === 'string' || measurementFractionRowsFor(operation, value).length > 0).map(([labels]) => labels)
    }))
});
const resolveNumberProfile = withLabelChoices(exactResolver((labels: string[]) =>
    labels.some(label => measurementWordProblemNumberKinds.includes(label)) ? chooseNumberProfile(labels) : 'integer' as const), {
    ...chooseNumberProfile.labelChoices!, kind: 'alternatives',
    defaults: [{labels: [Scope.IntegerNumbers]}]
});

export const spec: GeneratorSpec = {
    generatorId: 'measurement-word-problems',
    generalLabels: [
        Scope.SingleStep,
        Scope.TwoOperands,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero
    ],
    compatibility: [generatorLabelRule('measurement-operand-digits', [
        Area.Addition,
        Area.Subtraction,
        Area.Multiplication,
        Area.Division,
        Scope.IntegerNumbers,
        Scope.FractionNumbers,
        Scope.DecimalNumbers,
        Scope.SingleDigitSmallestOperand,
        Scope.SingleDigitLargestOperand,
        Scope.TwoDigitLargestOperand,
        Scope.SingleDigitDivisor
    ], selected => {
        const integer = selected(Scope.IntegerNumbers) && !selected(Scope.FractionNumbers);
        if (selected(Area.Division)) return selected(Scope.SingleDigitDivisor);
        if (selected(Area.Multiplication)) return integer
            ? selected(Scope.SingleDigitSmallestOperand)
            : selected(Scope.SingleDigitLargestOperand);
        if ((selected(Area.Addition) || selected(Area.Subtraction)) && integer) return (
            selected(Scope.SingleDigitLargestOperand) || selected(Scope.TwoDigitLargestOperand)
        );
        return !selected(Scope.SingleDigitSmallestOperand)
            && !selected(Scope.SingleDigitLargestOperand)
            && !selected(Scope.TwoDigitLargestOperand)
            && !selected(Scope.SingleDigitDivisor);
    }), generatorLabelRule('measurement-canonical-range', [
        ...measurementRangeLabels, ...measurementRangeContext
    ], selected => {
        const labels = [...measurementRangeLabels, ...measurementRangeContext].filter(selected);
        const range = resolveCanonicalRangeFromLabels(labels);
        return range !== undefined && permitsMeasurementRange(labels, range);
    }), generatorLabelRule('measurement-fraction-profile',
        [...measurementWordProblemNumberKinds, ...measurementFractionAreas.map(([area]) => area)], selected => {
            if (!selected(Scope.FractionNumbers)) return true;
            const operation = measurementFractionAreas.find(([label]) => selected(label))?.[1];
            const labels = measurementWordProblemNumberKinds.filter(selected).sort();
            return operation !== undefined && measurementFractionRowsFor(operation, {kind: 'fraction', labels}).length > 0;
        })]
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
        numberProfiles.map(([labels]) => labels)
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
