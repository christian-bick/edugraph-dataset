import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {extractConfig, generateWithLabels} from '../../../lib/utils.ts';
import {resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {MeasurementConversionProblemsGenerator} from './generator.ts';
import {MeasurementConversionProblemsGeneratorSchema as schema, spec} from './spec.ts';
import {storyNumericLabels, storyNumericProfiles, permitsStoryNumericProfile} from './range-profile.ts';
import {conversionStoryTuples, conversionStoryWidthTuples, conversionStoryOperands} from './numeric-domain.ts';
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
            Scope.ThreeOperands,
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
            expect(new Set(stub.labels.filter(label => !storyNumericLabels.includes(label))))
                .toEqual(new Set([...pairLabels, numberLabel]));
        }
    });

    it('rejects unsupported pair and number-kind combinations', () => {
        expect(() => generateWithLabels(generator, [
            Area.UnitMagnitudeScaling,
            Scope.KilometerScale,
            Scope.CentimeterScale,
            Scope.IntegerNumbers
        ])).toThrow('Unsupported exact label combination');
        expect(() => generateWithLabels(generator, [
            Area.UnitFactorScaling,
            Scope.PoundScale,
            Scope.OunceScale,
            Scope.IntegerNumbers,
            Scope.DecimalNumbers
        ])).toThrow('Ambiguous exact label mapping');
    });

    it('resolves every feasible unit/kind/range/width profile before drawing', () => {
        expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
        const evaluator = createLabelDependencyEvaluator();
        for (const [pairLabels] of pairCases) for (const [label] of [
            [Scope.IntegerNumbers, 'integer'], [Scope.DecimalNumbers, 'decimal']
        ] as const) for (const profile of storyNumericProfiles) {
            const labels = [...pairLabels, label, ...profile.labels];
            if (!permitsStoryNumericProfile(labels, profile)) continue;
            const direct = extractConfig(schema, labels);
            const planned = resolveSchemaChoices(schema, labels,
                {unitPair: pairLabels, numberKind: [label], numericProfile: profile.labels});
            expect(direct.config).toEqual(planned.config);
            expect(direct.config.numericProfile).toEqual({range: profile.range, largestDigits: profile.largestDigits});
            const evaluation = evaluator.evaluate([...spec.generalLabels, ...planned.resolvedLabels]);
            expect(evaluation.assessments.filter(item => ['operandCount', 'operandDigits'].includes(item.facet))
                .every(item => item.status === 'satisfied')).toBe(true);
            const {data} = generator.generate(direct.config);
            expect(hasCanonicalRangeWitness([1, data.pair.factor, data.conversion.largerHundredths / 100,
                data.conversion.smallerHundredths / 100, data.additionalTargetHundredths / 100,
                data.totalTargetHundredths / 100], profile.range)).toBe(true);
        }
    });
    it('partitions every original story exactly once by the given three operands', () => {
        for (const [, pairId] of pairCases) for (const kind of ['integer', 'decimal'] as const) {
            const actual = new Set<string>(), expected = new Set<string>();
            for (const profile of storyNumericProfiles) {
                for (const tuple of conversionStoryTuples(pairId, kind, profile.range)) expected.add(JSON.stringify(tuple));
                for (const tuple of conversionStoryWidthTuples(pairId, kind, profile.range, profile.largestDigits)) {
                    const key = JSON.stringify(tuple);
                    expect(actual.has(key)).toBe(false); actual.add(key);
                    const operands = conversionStoryOperands(pairId, tuple);
                    expect(operands).toHaveLength(3);
                    if (profile.largestDigits !== false) expect(String(Math.max(...operands)).length).toBe(profile.largestDigits);
                }
            }
            expect(actual).toEqual(expected);
        }
    });
});
