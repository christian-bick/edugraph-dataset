import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {extractConfig, generateWithLabels} from '../../../lib/utils.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {spec as unitRateSource} from '../../../spec/ccss/grade-06.ts';
import {implementationTodos as pendingProportionalRateTargets, spec as proportionalRateSource} from '../../../spec/ccss/grade-07.ts';
import type {ViewSpec} from '../../../types/view-spec.ts';
import {UnitRateRelationsGenerator} from './generator.ts';
import {UnitRateRelationsGeneratorSchema as schema, spec} from './spec.ts';
import {unitRateFramesForRange, unitRateIntegerProfiles, unitRateRangeProfiles} from './numeric-domain.ts';
import {spec as fractionalRateSpec} from '../../../visuals/views/ratio/fractional-unit-rate-computation/spec.ts';
import {spec as languageSpec} from '../../../visuals/views/ratio/unit-rate-language/spec.ts';
import {spec as problemSpec} from '../../../visuals/views/ratio/unit-rate-problem/spec.ts';

describe('unit-rate-relations capabilities', () => {
    it('admits both fractional operand roles together and retains the original default range choices', () => {
        const operandLabels = [Scope.FractionDividend, Scope.FractionDivisor];
        const admittedChoices = (labels: string[]) =>
            normalizeSchemaChoices(schema, labels, 'generator')[0]!.alternatives.map(choice => choice.labels);
        const ratioLabels = [Area.RatioEquivalence, ...operandLabels];
        const generated = generateWithLabels(new UnitRateRelationsGenerator(), ratioLabels);

        expect([5, 10]).toContain(extractConfig(schema, ratioLabels).config.range);
        expect(generated?.labels).toEqual(expect.arrayContaining(operandLabels));
        for (const labels of [ratioLabels, [Area.RatioEquivalence, Scope.FractionDividend], [Area.RatioEquivalence, Scope.FractionDivisor]]) {
            const choices = admittedChoices(labels);
            expect(choices).toHaveLength(2);
            expect(new Set(choices.flat())).toEqual(new Set([...operandLabels, Scope.NumbersSmaller5, Scope.NumbersSmaller10]));
            for (const choice of choices) {
                const resolution = resolveSchemaChoices(schema, labels, {range: choice});
                expect(resolution.config.range).toBe(choice.includes(Scope.NumbersSmaller5) ? 5 : 10);
                expect(new Set(resolution.resolvedLabels)).toEqual(new Set(choice));
            }
        }
        expect(new Set(admittedChoices([]).map(labels => labels.join()))).toEqual(
            new Set(unitRateIntegerProfiles.map(({labels}) => [...labels].sort().join()))
        );
        expect(admittedChoices([...ratioLabels, Scope.NumbersSmaller100])).toEqual([]);
        expect(admittedChoices(operandLabels)).toEqual([]);
    });

    it('resolves all four finite bands directly and through planned choices for both consumers', () => {
        expect(unitRateRangeProfiles.map(({range}) => [range.min, range.max])).toEqual([[0, 5], [0, 10], [0, 20], [0, 100]]);
        expect(unitRateRangeProfiles.map(({range}) => unitRateFramesForRange(range).length)).toEqual([22, 74, 144, 1027]);
        const evaluator = createLabelDependencyEvaluator();
        for (const profile of unitRateIntegerProfiles) {
            for (const frame of unitRateFramesForRange(profile.range)) {
                expect(String(frame.first)).toHaveLength(profile.range.dividendDigits);
                expect(String(frame.second)).toHaveLength(1);
            }
            expect(extractConfig(schema, profile.labels).config.range).toEqual(profile.range);
            expect(resolveSchemaChoices(schema, profile.labels, {range: profile.labels}).config.range).toEqual(profile.range);
            for (const view of [languageSpec, problemSpec]) {
                const labels = [...spec.generalLabels!, ...view.generalLabels!, ...profile.labels];
                const result = evaluator.evaluate(labels);
                expect(result.errors).toEqual([]);
                expect(result.conflicts).toEqual([]);
                expect(result.assessments.filter(item => item.status === 'missing')).toEqual([]);
            }
            expect(new Set(generateWithLabels(new UnitRateRelationsGenerator(), profile.labels)!.labels)).toEqual(new Set(profile.labels));
        }
        expect(generateWithLabels(new UnitRateRelationsGenerator(), [])).not.toBeNull();
    });

    it('uses the same mathematical relation for interpretation and execution', () => {
        setSeed(19);
        const interpreted = generateWithLabels(new UnitRateRelationsGenerator(), [Scope.NumbersSmaller100, Ability.Interpretation]);
        setSeed(19);
        expect(generateWithLabels(new UnitRateRelationsGenerator(), [Scope.NumbersSmaller100, Ability.ProcedureExecution])).toEqual(interpreted);
    });

    it.each([
        ['6.NS.A.1-fraction-division-execution~72b2ca86', fractionalRateSpec, false],
        ['6.NS.A.1-fraction-division-interpretation~9e277231', languageSpec, false],
        ['6.NS.A.1-fraction-division-story-creation~45259c35', languageSpec, false],
        ['6.RP.A.2-unit-rate-language~de60f255', languageSpec, true],
        ['6.RP.A.3b-unit-rate-problems~f4428816', problemSpec, true],
        ['7.RP.A.1-fractional-unit-rate~b52128d5', fractionalRateSpec, true]
    ] as const)('checks the rate relation path for %s', (id, view: ViewSpec, expected) => {
        const target = [...unitRateSource, ...proportionalRateSource, ...pendingProportionalRateTargets].find(candidate => candidate.id === id);
        expect(target).toBeDefined();
        const result = planModelCompatibility(target!, {...spec, schema, spec}, {...view, schema: {}, spec: view});
        expect(result.supported).toBe(expected);
    });
});
