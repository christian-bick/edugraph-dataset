import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {extractConfig, findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {unitPairs} from '../../../spec/kmk/_builders.ts';
import {implementationTodos, spec as active} from '../../../spec/kmk/primary.ts';
import {MeasurementConversionValuesGenerator} from './generator.ts';
import {conversionValueRangeProfiles, conversionValueTuples} from './numeric-domain.ts';
import {MeasurementConversionValuesGeneratorSchema as schema, spec} from './spec.ts';

const notation = [Scope.DecimalNumbers, Scope.SingleMeasurementUnit, Scope.MultipleMeasurementUnits];
const generator = new MeasurementConversionValuesGenerator();

it('selects the finite mixed profile for the six exact authored primary unit pairs', () => {
    const targets = [...implementationTodos, ...active].filter(({id}) => id.startsWith('KMK.P22.i1.f3r-express-mixed-units~'));
    expect(targets).toHaveLength(6);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const {labels} of targets) {
        expect(schema.numericProfile[1](labels)).toBe('mixed-decimal');
        expect(generateWithLabels(generator, labels)?.data.numericExamples.numberKind).toBe('decimal');
    }

    let cells = 0;
    for (const pairLabels of unitPairs) {
        const pairId = schema.unitPair[1]([...pairLabels])!;
        for (const {range, labels: rangeLabels} of conversionValueRangeProfiles) {
            if (!conversionValueTuples(pairId, 'mixed-decimal', range).length) continue;
            const requested = [...pairLabels, ...notation, ...rangeLabels, Ability.ProcedureExecution];
            const direct = extractConfig(schema, requested);
            const planned = resolveSchemaChoices(schema, requested, {
                unitPair: pairLabels, numericProfile: [Scope.DecimalNumbers], range: rangeLabels
            });
            expect(planned.config).toEqual(direct.config);
            const {data: {pair, numericExamples: {equalities}}} = generator.generate(planned.config);
            expect(hasCanonicalRangeWitness([1, pair.factor, ...equalities.flatMap(row =>
                [row.largerHundredths / 100, row.smallerHundredths / 100])], range)).toBe(true);
            for (const row of equalities) {
                const smallerWhole = row.smallerHundredths / 100;
                expect(Number.isInteger(smallerWhole)).toBe(true);
                expect(smallerWhole).toBeGreaterThan(pair.factor);
                expect(smallerWhole % pair.factor).toBeGreaterThan(0);
            }
            cells++;
        }
    }
    expect(cells).toBe(11);
});

it('rejects prohibited unit contexts and ranges without changing legacy number-kind choices', () => {
    const range = conversionValueRangeProfiles.find(profile => profile.range.max === 1000)!;
    for (const excludedPair of ['pound-ounce', 'euro-cent', 'square-meter-square-centimeter'] as const) {
        expect(conversionValueTuples(excludedPair, 'mixed-decimal', range.range)).toEqual([]);
    }
    expect(conversionValueTuples('kilometer-meter', 'mixed-decimal', range.range)).toEqual([]);
    expect(schema.numericProfile[1]([Scope.IntegerNumbers])).toBe('integer');
    expect(schema.numericProfile[1]([Scope.DecimalNumbers])).toBe('decimal');
    expect(schema.numericProfile[1]([Scope.IntegerNumbers, Scope.MultipleMeasurementUnits])).toBeUndefined();
    const effective = [Area.UnitMagnitudeScaling, Scope.KilometerScale, Scope.MeterScale, Scope.DecimalNumbers, ...range.labels];
    expect(spec.compatibility![1]!.predicate({
        exact: (scope, label) => scope === 'target' ? label === Scope.MultipleMeasurementUnits : effective.includes(label),
        has: (scope, label) => scope === 'target' ? label === Scope.MultipleMeasurementUnits : effective.includes(label)
    })).toBe(false);
});
