import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {MeasurementNumberLineGenerator} from './generator.ts';
import {spec} from './spec.ts';
import {MeasurementNumberLineGeneratorSchema as schema} from './spec.ts';
import {measurementLineProfiles} from './profiles.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {spec as viewSpec} from '../../../visuals/views/measurement/measurement-number-line/spec.ts';

const measurementCases = [
    [[Scope.MeterScale], [Scope.MeterScale], 'length'],
    [[Scope.HourIntervals], [Scope.HourIntervals], 'time'],
    [[Scope.VolumeMeasurement, Scope.LiquidVolumes, Scope.LiterScale], [Scope.VolumeMeasurement, Scope.LiquidVolumes, Scope.LiterScale], 'liquid-volume'],
    [[Scope.KilogramScale], [Scope.KilogramScale], 'weight'],
    [[Scope.Dollar], [Scope.Dollar], 'money']
] as const;

const numberCases = [
    [Scope.FractionNumbers, Area.NumerationWithFractions, 'fraction'],
    [Scope.DecimalNumbers, Area.NumerationWithDecimals, 'decimal']
] as const;

describe('MeasurementNumberLineGenerator spec integration', () => {
    const generator = new MeasurementNumberLineGenerator();

    it('resolves every unit/number-kind/canonical-count cell through direct and planned paths', () => {
        const evaluator = createLabelDependencyEvaluator();
        for (const {value: numberProfile, labels} of measurementLineProfiles) {
            expect(extractConfig(schema, labels).config).toEqual({numberProfile});
            expect(resolveSchemaChoices(schema, labels, {numberProfile: labels}).config).toEqual({numberProfile});
            const result = evaluator.evaluate([...spec.generalLabels!, ...viewSpec.generalLabels!, ...labels]);
            expect(result.errors).toEqual([]);
            expect(result.conflicts).toEqual([]);
            expect(result.assessments.filter(item => item.status === 'missing')).toEqual([]);
        }
    });

    it('distinguishes reduced targets from intervals and rendered currency precision', () => {
        expect(spec.generalLabels).toEqual([Scope.NumbersWithoutNegatives, Scope.NumbersWithZero]);
        const labels = measurementLineProfiles.filter(({value}) => value.measurementKind === 'length'
            && value.numberKind === 'fraction').map(choice => choice.labels);
        expect(labels.some(choice => choice.includes(Scope.EighthFractions) && choice.includes(Scope.HalfFractions))).toBe(true);
        expect(labels.some(choice => choice.includes(Scope.QuarterFractions) && !choice.includes(Scope.EighthFractions))).toBe(true);
        expect(labels.flat()).not.toContain(Scope.CommonDenominator);
        expect(labels.flat()).not.toContain(Scope.UnlikeDenominators);
        for (const {labels, value} of measurementLineProfiles.filter(choice => choice.value.numberKind === 'decimal')) {
            expect(labels).toContain(value.measurementKind === 'money' ? Scope.HundredthDecimals : Scope.TenthDecimals);
        }
    });

    it('uses a unit-fraction target measurement for unit-only positioning requests', () => {
        const request = [Area.NumerationWithFractions, Scope.MeterScale, Scope.Numberline, Scope.UnitFractions, Ability.VisualArticulation];
        const alternatives = normalizeSchemaChoices(schema, request, 'generator')[0]!.alternatives;
        expect(alternatives.length).toBeGreaterThan(0);
        for (const {labels} of alternatives) {
            const {config} = resolveSchemaChoices(schema, request, {numberProfile: labels});
            expect(generateWithLabels(generator, [...labels])!.data.numberKind).toBe('fraction');
            const data = generator.generate(config).data;
            expect(data.tickValues[data.targetIndex]!.numerator).toBe(1);
        }
    });

    it('resolves the complete corrected 10-target matrix', () => {
        for (const [measurementLabels, resolvedMeasurementLabels, measurementKind] of measurementCases) {
            for (const [numberLabel, numerationArea, numberKind] of numberCases) {
                const labels = [
                    Scope.Numberline,
                    Ability.VisualArticulation,
                    ...measurementLabels,
                    numberLabel,
                    numerationArea
                ];
                setSeed(`${measurementKind}-${numberKind}`);
                const stub = generateWithLabels(generator, labels);
                expect(stub).not.toBeNull();
                expect(stub!.data).toMatchObject({measurementKind, numberKind});
                expect(stub!.labels).toEqual(expect.arrayContaining([
                    ...resolvedMeasurementLabels,
                    numerationArea,
                    numberKind === 'fraction' ? Scope.ProperFractions : numberLabel
                ]));
                if (numberKind === 'fraction') expect(stub!.labels).not.toContain(Scope.FractionNumbers);
                expect(stub!.labels).not.toContain(Area.MeasuringWithUnits);
                expect(stub!.labels).not.toContain(Scope.Numberline);
                expect(stub!.labels).not.toContain(Ability.VisualArticulation);
            }
        }
    });

    it('resolves Dollar as a unit-measurement Scope', () => {
        setSeed('money-decimal-line');
        const stub = generateWithLabels(generator, [
            Scope.Dollar,
            Scope.DecimalNumbers,
            Area.NumerationWithDecimals,
            Scope.Numberline,
            Ability.VisualArticulation
        ]);
        expect(stub).not.toBeNull();
        expect(stub!.data.measurementKind).toBe('money');
        expect(stub!.labels).toContain(Scope.Dollar);
        expect(stub!.labels).not.toContain(Area.MeasuringWithUnits);
    });
});
