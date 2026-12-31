import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {extractConfig, generateWithLabels} from '../../../lib/utils.ts';
import {resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {MeasurementConversionProblemsGenerator} from './generator.ts';
import {MeasurementConversionProblemsGeneratorSchema as schema, spec} from './spec.ts';
import {storyNumericProfiles} from './range-profile.ts';
import {conversionStoryTuples} from './numeric-domain.ts';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';

const pairCases = [
    [[Area.UnitMagnitudeScaling, Scope.KilometerScale, Scope.MeterScale], 'kilometer-meter'],
    [[Area.UnitMagnitudeScaling, Scope.MeterScale, Scope.CentimeterScale], 'meter-centimeter'],
    [[Area.UnitMagnitudeScaling, Scope.KilogramScale, Scope.GramScale], 'kilogram-gram'],
    [[Area.UnitFactorScaling, Scope.PoundScale, Scope.OunceScale], 'pound-ounce'],
    [[Area.UnitMagnitudeScaling, Scope.VolumeMeasurement, Scope.LiquidVolumes, Scope.LiterScale, Scope.MilliliterScale], 'liter-milliliter'],
    [[Area.UnitFactorScaling, Scope.HourIntervals, Scope.MinuteIntervals], 'hour-minute'],
    [[Area.UnitFactorScaling, Scope.MinuteIntervals, Scope.SecondIntervals], 'minute-second']
] as const;

describe('MeasurementConversionProblemsGenerator spec integration', () => {
    const generator = new MeasurementConversionProblemsGenerator();

    it('owns the invariant equation, conversion, addition, and multistep math', () => {
        expect(spec.generalLabels).toEqual(expect.arrayContaining([
            Area.Equation,
            Area.UnitScaleRelation, Scope.MultipleFramesOfReference,
            Area.Addition,
            Scope.MultiStep,
            Scope.TwoOperands,
            Scope.NumbersWithoutNegatives,
            Scope.NumbersWithoutZero
        ]));
        expect(spec.generalLabels).not.toContain(Ability.ProcedureExecution);
        expect(spec.generalLabels).not.toContain(Ability.TextualReception);
    });

    it.each(pairCases)('resolves both number kinds for %s', (pairLabels, pairId) => {
        for (const [numberLabel, numberKind] of [
            [Scope.IntegerNumbers, 'integer'],
            [Scope.DecimalNumbers, 'decimal']
        ] as const) {
            setSeed(`${pairId}-${numberKind}`);
            const stub = generateWithLabels(generator, [
                Area.Equation,
                Scope.MultiStep,
                ...pairLabels,
                numberLabel,
                Ability.TextualReception,
                Ability.ProcedureExecution
            ])!;
            expect(stub).not.toBeNull();
            expect(stub.data.kind).toBe('measurement-conversion-story');
            expect(stub.data.pair.id).toBe(pairId);
            expect(stub.data.numberKind).toBe(numberKind);
            expect(stub.labels).toEqual(expect.arrayContaining([...pairLabels, numberLabel]));
        }
    });

    it('rejects mismatched scales and contradictory number kinds', () => {
        expect(() => extractConfig(schema, [Scope.KilometerScale, Scope.CentimeterScale])).toThrow();
        expect(() => extractConfig(schema, [Scope.IntegerNumbers, Scope.DecimalNumbers])).toThrow();
    });

    it('resolves every equation profile with both original probabilities and role widths', () => {
        expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
        const evaluator = createLabelDependencyEvaluator();
        const total = {integer: 0, decimal: 0};
        const mass = {integer: 0, decimal: 0};
        for (const {labels, value, weight} of storyNumericProfiles) {
            const {unitPair, numberKind, range, indices} = value;
            const direct = extractConfig(schema, labels);
            const planned = resolveSchemaChoices(schema, labels, {profile: labels});
            expect(direct.config).toEqual(planned.config);
            expect(direct.config.profile).toEqual(value);
            const evaluation = evaluator.evaluate([...spec.generalLabels, ...planned.resolvedLabels]);
            expect(evaluation.conflicts).toEqual([]);
            const {data} = generator.generate(direct.config);
            expect(hasCanonicalRangeWitness([1, data.pair.factor, data.conversion.largerHundredths / 100,
                data.conversion.smallerHundredths / 100, data.additionalTargetHundredths / 100,
                data.totalTargetHundredths / 100], range)).toBe(true);
            const tuples = conversionStoryTuples(unitPair, numberKind, range);
            total[numberKind] += indices.length;
            mass[numberKind] += weight;
            for (const index of indices) {
                const tuple = tuples[index]!;
                const factor = data.pair.factor;
                const divide = tuple.sourceSide === 'smaller';
                const source = tuple.largerHundredths * (divide ? factor : 1) / 100;
                const converted = tuple.largerHundredths * (divide ? 1 : factor) / 100;
                const pairs = [[source, factor], [converted, tuple.additionalTargetHundredths / 100]]
                    .filter(pair => pair.every(Number.isInteger));
                const names = ['Single', 'Two', 'Three', 'Four'];
                const expected = new Set(pairs.flatMap(pair => {
                    const min = String(Math.min(...pair)).length;
                    return [(min > 3 ? 'Multiple' : names[min - 1]) + 'DigitSmallestOperand',
                        names[String(Math.max(...pair)).length - 1] + 'DigitLargestOperand'];
                }));
                if (divide) {
                    expected.add('IntegerDivisor');
                    expected.add((factor === 1000 ? 'Multiple' : names[String(factor).length - 1]) + 'DigitDivisor');
                    expected.add(Number.isInteger(source) ? 'IntegerDividend' : 'DecimalDividend');
                    if (Number.isInteger(source)) expected.add(names[String(source).length - 1] + 'DigitDividend');
                }
                const actual = labels.filter(label => /Operand$|Dividend$|Divisor$/.test(label));
                if (!labels.includes(divide ? Area.Division : Area.Multiplication)
                    || actual.length !== expected.size || actual.some(label => !expected.has(label.split('/').at(-1)!)))
                    throw new Error('Incomplete conversion labels: ' + JSON.stringify({tuple, factor, labels}));
            }
        }
        expect(total).toEqual({integer: 560, decimal: 15750});
        expect(mass.integer).toBeCloseTo(15);
        expect(mass.decimal).toBeCloseTo(17);
    });
});
