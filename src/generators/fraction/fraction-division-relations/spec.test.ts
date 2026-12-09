import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {extractConfig, findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {FractionDivisionRelationsGenerator} from './generator.ts';
import {FractionDivisionRelationsGeneratorSchema, spec} from './spec.ts';
import type {FractionDivisionRelationProblem} from '../../../types/problems.ts';
import {expectedDivisionClaims} from './number-profile-fixtures.ts';
import {divisionNumberProfiles} from './number-profiles.ts';

const magnitudeOf = (data: FractionDivisionRelationProblem): Scope => {
    const operand = data.operandProfile === 'integer-by-fraction' ? data.divisor : data.dividend;
    return operand.numerator < operand.denominator ? Scope.ProperFractions : Scope.ImproperFractions;
};
const zeroOf = (data: FractionDivisionRelationProblem) => data.model.completeGroups === 0 ? Scope.NumbersWithZero : Scope.NumbersWithoutZero;
const withoutRange = (labels: readonly string[]) => labels.filter(label => ![Scope.NumbersSmaller5, Scope.NumbersSmaller10,
    Scope.NumbersSmaller20, Scope.NumbersSmaller100].includes(label as never));

const profiles = [
    [[Scope.FractionDividend, Scope.FractionDivisor], 'fraction-by-fraction'],
    [[Scope.FractionDividend, Scope.IntegerDivisor], 'fraction-by-integer'],
    [[Scope.IntegerDividend, Scope.FractionDivisor], 'integer-by-fraction']
] as const;

describe('fraction-division-relations capabilities', () => {
    it('owns division and its nonnegative domain without a learner action', () => {
        expect(spec.generalLabels).toEqual([Area.Division, Scope.NumbersWithoutNegatives, Scope.TwoOperands]);
        expect(spec).not.toHaveProperty('inferredLabels');
        expect(findSchemaFallbackContractIssues(FractionDivisionRelationsGeneratorSchema)).toEqual([]);
    });

    it.each(profiles)('resolves the exact original operand bundle %s', (labels, operandProfile) => {
        const problem = generateWithLabels(new FractionDivisionRelationsGenerator(), [
            Area.Division, Scope.NumbersWithoutNegatives, ...labels, Ability.ProcedureExecution
        ])!;
        expect(problem.data.operandProfile).toBe(operandProfile);
        expect(new Set(withoutRange(problem.labels))).toEqual(new Set([...labels, magnitudeOf(problem.data), zeroOf(problem.data), ...expectedDivisionClaims(problem.data)]));
        expect(problem.data).not.toHaveProperty('equationWitness');
        expect(problem.data).not.toHaveProperty('multiplicationWitness');
    });

    it.each(profiles)('selects the mathematical witnesses for %s when requested', (labels) => {
        for (const [mathematicalLabel, field] of [
            [Area.Equation, 'equationWitness'], [Area.Multiplication, 'multiplicationWitness']
        ] as const) {
            const problem = generateWithLabels(new FractionDivisionRelationsGenerator(), [...labels, mathematicalLabel])!;
            expect(problem.data[field]).toBeDefined();
            expect(new Set(withoutRange(problem.labels))).toEqual(new Set([...labels, mathematicalLabel, magnitudeOf(problem.data), zeroOf(problem.data), ...expectedDivisionClaims(problem.data)]));
        }
    });

    it('supports both optional witnesses as one conjunction', () => {
        const labels = [Scope.FractionDividend, Scope.FractionDivisor, Area.Equation, Area.Multiplication];
        const problem = generateWithLabels(new FractionDivisionRelationsGenerator(), labels)!;
        expect(problem.data.equationWitness).toBeDefined();
        expect(problem.data.multiplicationWitness).toBeDefined();
        expect(new Set(withoutRange(problem.labels))).toEqual(new Set([...labels, magnitudeOf(problem.data), zeroOf(problem.data), ...expectedDivisionClaims(problem.data)]));
    });

    it('rejects conflicting original role bundles', () => {
        for (const labels of [
            [Scope.FractionDividend, Scope.IntegerDividend, Scope.FractionDivisor],
            [Scope.IntegerDividend, Scope.IntegerDivisor],
            [Scope.FractionDividend, Scope.FractionDivisor, Scope.IntegerDivisor]
        ]) {
            expect(() => generateWithLabels(new FractionDivisionRelationsGenerator(), labels)).toThrow();
        }
    });

    it('requires an original operand relation for a common-denominator or related-fraction request', () => {
        const byLabels = new Map(divisionNumberProfiles.map(p => [JSON.stringify(p.labels), p]));
        for (const required of [Scope.CommonDenominator, Scope.RelatedFractions]) {
            const choices = normalizeSchemaChoices(FractionDivisionRelationsGeneratorSchema, [required], 'generator')
                .find(domain => domain.field === 'numberProfile')!.alternatives;
            expect(choices.length).toBeGreaterThan(0);
            expect(choices.every(choice => {
                const profile = byLabels.get(choice.id)!;
                return profile.commonDenominator || required === Scope.RelatedFractions && profile.labels.includes(Scope.CommonNumerator);
            })).toBe(true);
        }
        for (const labels of [[Scope.UnitFractions, Scope.FractionDividend, Scope.IntegerDivisor],
            [Scope.UnitFractions, Scope.IntegerDividend, Scope.FractionDivisor], [Scope.IntegerNumbers]]) {
            expect(() => extractConfig(FractionDivisionRelationsGeneratorSchema, labels)).toThrow(/cannot complete/);
        }
    });

    const magnitudeCases = [Scope.ProperFractions, Scope.ImproperFractions].flatMap(magnitude =>
        profiles.map(([roles, operandProfile]) => ({roles, operandProfile, magnitude})));
    it.each(magnitudeCases)('supports a preselected $magnitude operand for $operandProfile',
        ({roles, operandProfile, magnitude}) => {
            for (let seed = 0; seed < 20; seed++) {
                setSeed(seed);
                const generated = generateWithLabels(new FractionDivisionRelationsGenerator(), [...roles, magnitude])!;
                expect(generated.data.operandProfile).toBe(operandProfile);
                expect(generated.labels).toContain(magnitude);
                expect(magnitudeOf(generated.data)).toBe(magnitude);
            }
        }, 15_000);

    it('is independent of the leaf Ability and contains no selected unknown', () => {
        const labels = [Area.Division, Scope.NumbersWithoutNegatives, Scope.IntegerDividend, Scope.FractionDivisor];
        setSeed(93);
        const execution = generateWithLabels(new FractionDivisionRelationsGenerator(), [...labels, Ability.ProcedureExecution]);
        setSeed(93);
        expect(generateWithLabels(new FractionDivisionRelationsGenerator(), [...labels, Ability.TextualArticulation])).toEqual(execution);
        expect(execution!.data).not.toHaveProperty('unknown');
        expect(execution!.data).not.toHaveProperty('prompt');
    });

    const properFractionByInteger = [Scope.FractionDividend, Scope.IntegerDivisor, Scope.ProperFractions];
    it.each(Array.from({length: 32}, (_, seed) => seed))(
        'generates zero complete groups when dividing a proper fraction by an integer at seed %i', seed => {
            setSeed(seed);
            const result = generateWithLabels(new FractionDivisionRelationsGenerator(), properFractionByInteger)!;
            expect(result.data.model.completeGroups).toBe(0);
            expect(result.labels).toContain(Scope.NumbersWithZero);
        });

    it('rejects impossible group-count requests for a proper fraction divided by an integer', () => {
        const contradictory = [...properFractionByInteger, Scope.NumbersWithoutZero];
        const result = planCompatibility({identity: {targetId: 'infeasible-profile', generatorId: spec.generatorId, viewId: 'proof'},
            targetLabels: contradictory, generatorLabels: spec.generalLabels, viewLabels: [], generatorRules: spec.compatibility,
            fields: normalizeSchemaChoices(FractionDivisionRelationsGeneratorSchema, contradictory, 'generator')});
        expect(result.supported).toBe(false);
        expect(() => extractConfig(FractionDivisionRelationsGeneratorSchema, contradictory)).toThrow(/cannot complete/);
        expect(() => extractConfig(FractionDivisionRelationsGeneratorSchema,
            [...properFractionByInteger, Scope.NumbersWithZero, Scope.NumbersWithoutZero]))
            .toThrow(/cannot complete|Ambiguous exact label mapping/);
    });
});
