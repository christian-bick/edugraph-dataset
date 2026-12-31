import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {setSeed} from '../../../lib/random.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {extractConfig, findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-06.ts';
import type {ExactPowerFact} from '../../../types/problems.ts';
import {spec as evaluationView, NumericalPowerExpressionEvaluateViewSchema} from '../../../visuals/views/operations/numerical-power-expression-evaluate/spec.ts';
import {spec as writingView, NumericalPowerExpressionWriteViewSchema} from '../../../visuals/views/operations/numerical-power-expression-write/spec.ts';
import {NumericalPowerExpressionsGenerator} from './generator.ts';
import {NumericalPowerExpressionsGeneratorSchema, spec} from './spec.ts';

describe('exact expression structure/exponent capability bundles', () => {
    it('can resolve a range alone but requires a complete numeric profile for matching', () => {
        const range = Scope.NumbersSmaller5;
        const accepts = (labels: string[]) => {
            const selected = (scope: string, label: string) => scope === 'generator' && labels.includes(label);
            return spec.compatibility!.every(rule => rule.predicate({has: selected, exact: selected}));
        };
        expect(NumericalPowerExpressionsGeneratorSchema.range[1]([range])?.max).toBe(5);
        expect(accepts([range])).toBe(false);
        const signedWithZero = [Scope.NumbersWithNegatives, Scope.NumbersWithZero];
        expect(accepts(signedWithZero)).toBe(false);
        expect(accepts([...signedWithZero, range])).toBe(true);
        expect(accepts([...signedWithZero, range, Scope.PositiveExponent])).toBe(false);
        expect(accepts([...signedWithZero, range, Scope.PositiveExponent, Area.OrderOfOperations])).toBe(true);
    });

    it('owns precisely the reviewed invariants and two genuine mathematical choices', () => {
        expect(spec.generalLabels).toEqual([Area.ArithmeticExpression, Area.Exponentiation,
            Scope.IntegerExponent, Scope.RationalNumbers]);
        expect(Object.keys(NumericalPowerExpressionsGeneratorSchema)).toEqual(['structure', 'exponents', 'numericProfile', 'range']);
        expect(NumericalPowerExpressionsGeneratorSchema.structure[2]).toEqual([[Scope.TwoOperands], [Area.OrderOfOperations, Scope.FourOperands], [Area.OrderOfOperations, Scope.MultipleOperands]]);
        expect(NumericalPowerExpressionsGeneratorSchema.exponents[2]).toEqual([[], [Scope.PositiveExponent]]);
        expect(findSchemaFallbackContractIssues(NumericalPowerExpressionsGeneratorSchema)).toEqual([]);
        for (const [structureLabels, structure] of [[[Scope.TwoOperands], 'single-power'], [[Area.OrderOfOperations, Scope.FourOperands], 'mixed-four-operands'], [[Area.OrderOfOperations, Scope.MultipleOperands], 'mixed-many-operands']] as const) {
            for (const [exponentLabels, exponents] of [[[], 'allow-zero'], [[Scope.PositiveExponent], 'positive']] as const) {
                const labels = [...structureLabels, ...exponentLabels];
                const resolved = extractConfig(NumericalPowerExpressionsGeneratorSchema, labels);
                expect(resolved.config).toMatchObject({structure, exponents});
                expect(resolved.config.numericProfile).toBeGreaterThan(0);
                const data = generateWithLabels(new NumericalPowerExpressionsGenerator(), labels)!.data;
                expect(data.precedenceWitness === null).toBe(structure === 'single-power');
                if (exponents === 'positive') expect(data.powerFacts.every(fact => fact.exponent > 0)).toBe(true);
            }
        }
    });

    it('executes both real evaluation plans with exact claims and actual fixed-view declarations', () => {
        const targets = [...activeTargets, ...implementationTodos].filter(target => target.id.startsWith('6.EE.A.1-evaluate-power-expressions~'));
        expect(targets).toHaveLength(2);
        for (const target of targets) {
            const writing = target.labels.includes(Ability.Formalization);
            const view = writing ? writingView : evaluationView;
            const viewSchema = writing ? NumericalPowerExpressionWriteViewSchema : NumericalPowerExpressionEvaluateViewSchema;
            const result = planCompatibility({identity: {targetId: target.id, generatorId: spec.generatorId, viewId: view.viewId},
                targetLabels: target.labels, generatorLabels: spec.generalLabels, viewLabels: view.generalLabels,
                generatorRules: spec.compatibility, viewRules: view.compatibility,
                fields: [...normalizeSchemaChoices(NumericalPowerExpressionsGeneratorSchema, target.labels, 'generator'),
                    ...normalizeSchemaChoices(viewSchema, target.labels, 'view')]});
            expect(result.supported).toBe(true);
            if (!result.supported) throw new Error(result.reason);
            for (let seed = 0; seed < 16; seed++) {
                const draw = generatePlannedDraw({generator: new NumericalPowerExpressionsGenerator(), viewSchema, plan: result.plan,
                    sampleKey: `${target.id}#${spec.generatorId}#${view.viewId}#train#question#inst:0`, seed, attempt: 1});
                const numeric = [Scope.NumbersWithNegatives, Scope.NumbersWithoutNegatives,
                    Scope.NumbersWithZero, Scope.NumbersWithoutZero];
                const ranges = [Scope.NumbersSmaller5, Scope.NumbersSmaller10, Scope.NumbersSmaller20, Scope.NumbersSmaller100];
                expect(new Set(draw.labels.filter(label => !numeric.includes(label as never) && !ranges.includes(label as never) && ![Scope.TwoOperands, Scope.FourOperands, Scope.MultipleOperands].includes(label as never))))
                    .toEqual(new Set([...target.labels, Scope.RationalNumbers, Scope.Base10,
                        ...(writing ? [Scope.NumbersSmaller5] : [])]));
                expect(draw.labels.filter(label => numeric.includes(label as never))).toHaveLength(2);
                expect(draw.labels.filter(label => ranges.includes(label as never))).toHaveLength(1);
                expect(draw.stub!.data.precedenceWitness === null).toBe(writing);
                if (target.labels.includes(Scope.PositiveExponent)) expect(draw.stub!.data.powerFacts.every((fact: ExactPowerFact) => fact.exponent > 0)).toBe(true);
            }
        }
    });

    it('selects the factor structure only when both roles are requested', () => {
        const labels = [Area.PowerBase, Area.Exponent, Scope.PositiveExponent];
        const domains = normalizeSchemaChoices(NumericalPowerExpressionsGeneratorSchema, labels, 'generator');
        expect(domains.find(domain => domain.field === 'structure')?.alternatives.map(choice => new Set(choice.labels)))
            .toEqual([new Set([Scope.TwoOperands])]);
        expect(domains.find(domain => domain.field === 'exponents')?.alternatives.map(choice => new Set(choice.labels)))
            .toEqual([new Set(labels)]);
        expect(domains.find(domain => domain.field === 'numericProfile')?.alternatives.map(choice => new Set(choice.labels)))
            .toEqual([new Set([Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero])]);
        const draw = generateWithLabels(new NumericalPowerExpressionsGenerator(), labels);
        expect(draw?.data.expression.kind).toBe('power');
        expect(draw?.data.powerFacts[0].exponent).toBeGreaterThanOrEqual(2);
        expect(draw?.labels).toEqual(expect.arrayContaining(labels));
    });

    it('rejects a future written-order claim at the writer without narrowing its uniform payload type', () => {
        const labels = [Area.ArithmeticExpression, Area.Exponentiation, Area.OrderOfOperations, Scope.IntegerExponent,
            Scope.ArabicNumerals, Ability.Formalization, Ability.TextualReception];
        const result = planCompatibility({identity: {targetId: 'future-prescribed-mixed-expression', generatorId: spec.generatorId, viewId: writingView.viewId},
            targetLabels: labels, generatorLabels: spec.generalLabels, viewLabels: writingView.generalLabels, viewRules: writingView.compatibility,
            fields: normalizeSchemaChoices(NumericalPowerExpressionsGeneratorSchema, labels, 'generator')});
        expect(result.supported).toBe(false);
    });

    it('keeps canonical mathematics Ability neutral and throws for unbound config', () => {
        const labels = [Area.OrderOfOperations, Scope.PositiveExponent];
        setSeed(23); const first = generateWithLabels(new NumericalPowerExpressionsGenerator(), [...labels, Ability.ProcedureExecution]);
        setSeed(23); expect(generateWithLabels(new NumericalPowerExpressionsGenerator(), [...labels, Ability.Interpretation])).toEqual(first);
        expect(() => new NumericalPowerExpressionsGenerator().generate({})).toThrow();
    });
});
