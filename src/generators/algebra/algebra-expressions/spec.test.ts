import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {generatePlannedDraw, resolvePlannedConfigurations} from '../../../lib/planned-generation.ts';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {enumerateDependencyAuditSelections} from '../../../lib/label-dependency-audit.ts';
import {getRandomState, setSeed} from '../../../lib/random.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {extractConfig, findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-06.ts';
import type {AlgebraicExpressionProblem, ExactPowerFact} from '../../../types/problems.ts';
import {spec as write, AlgebraExpressionWriteViewSchema as writeSchema} from '../../../visuals/views/operations/algebra-expression-write/spec.ts';
import {spec as parts, AlgebraExpressionPartsViewSchema as partsSchema} from '../../../visuals/views/operations/algebra-expression-parts/spec.ts';
import {spec as grouped, AlgebraSubexpressionInterpretationViewSchema as groupedSchema} from '../../../visuals/views/operations/algebra-subexpression-interpretation/spec.ts';
import {spec as evaluate, AlgebraExpressionEvaluateViewSchema as evaluateSchema} from '../../../visuals/views/operations/algebra-expression-evaluate/spec.ts';
import {spec as formula, AlgebraFormulaEvaluateViewSchema as formulaSchema} from '../../../visuals/views/operations/algebra-formula-evaluate/spec.ts';
import {spec as model, AlgebraExpressionModelViewSchema as modelSchema} from '../../../visuals/views/operations/algebra-expression-model/spec.ts';
import {AlgebraExpressionsGenerator} from './generator.ts';
import {AlgebraExpressionsGeneratorSchema, spec} from './spec.ts';
import {numericProfileLabels} from './numeric-profiles.ts';
import {expressionRangeLabels} from './range-profile.ts';

const viewEntries = [[write, writeSchema], [parts, partsSchema], [grouped, groupedSchema], [evaluate, evaluateSchema],
    [formula, formulaSchema], [model, modelSchema]] as const;
const operandCountLabels = [Scope.TwoOperands, Scope.ThreeOperands] as const;
const sourcePrefixes = ['6.EE.A.2a-write-letter-expressions~', '6.EE.A.2b-identify-expression-parts~',
    '6.EE.A.2b-interpret-subexpressions~', '6.EE.A.2c-evaluate-variable-expressions~', '6.EE.B.6-model-contextual-expression~'];
const plan = (targetId: string, labels: readonly string[], entry: typeof viewEntries[number]) => planCompatibility({
    identity: {targetId, generatorId: spec.generatorId, viewId: entry[0].viewId}, targetLabels: labels,
    generatorLabels: spec.generalLabels, viewLabels: entry[0].generalLabels,
    generatorRules: spec.compatibility, viewRules: entry[0].compatibility,
    fields: [...normalizeSchemaChoices(AlgebraExpressionsGeneratorSchema, labels, 'generator'),
        ...normalizeSchemaChoices(entry[1], labels, 'view')]
});

describe('algebra expression capability ownership and composition', () => {
    it('resolves complete mathematical bundles without invariant expression-kind or Ability claims', () => {
        expect(spec.generalLabels).toEqual([]);
        expect(Object.keys(AlgebraExpressionsGeneratorSchema)).toEqual(['frame', 'power']);
        expect(findSchemaFallbackContractIssues(AlgebraExpressionsGeneratorSchema)).toEqual([]);
        const frames = AlgebraExpressionsGeneratorSchema.frame[2];
        expect(frames).toHaveLength(59);
        expect(AlgebraExpressionsGeneratorSchema.power[2]).toEqual([[], [Area.Exponentiation, Scope.IntegerExponent],
            [Area.Exponentiation, Scope.IntegerExponent, Scope.PositiveExponent]]);
        const relations = new Set<string>();
        for (const labels of frames) for (const power of AlgebraExpressionsGeneratorSchema.power[2]) {
            if (power.length && !labels.includes(Area.NumericSubstitution)) continue;
            const frame = AlgebraExpressionsGeneratorSchema.frame[1]([...labels])!;
            relations.add(frame.relation);
            const stub = new AlgebraExpressionsGenerator().generate({frame, power: AlgebraExpressionsGeneratorSchema.power[1]([...power])})!;
            expect(stub.data.structuralExpression.kind).toBe(labels.includes(Area.ArithmeticExpression) ? 'numeric' : 'symbolic');
        }
        expect(relations.size).toBe(16);
    });

    it('executes all 21 reviewed actual target plans with exactly their observable claims', () => {
        const targets = [...activeTargets, ...implementationTodos].filter(target => sourcePrefixes.some(prefix => target.id.startsWith(prefix)));
        expect(targets).toHaveLength(21);
        for (const target of targets) {
            const intendedViewId = target.id.startsWith(sourcePrefixes[0]) ? write.viewId
                : target.id.startsWith(sourcePrefixes[1]) ? parts.viewId
                    : target.id.startsWith(sourcePrefixes[2]) ? grouped.viewId
                        : target.id.startsWith(sourcePrefixes[4]) ? model.viewId
                            : target.labels.includes(Ability.TextualReception) ? formula.viewId : evaluate.viewId;
            for (const entry of viewEntries) {
                const result = plan(target.id, target.labels, entry);
                expect(result.supported, `${target.id} at ${entry[0].viewId}`).toBe(entry[0].viewId === intendedViewId);
                if (!result.supported) continue;
                for (let seed = 0; seed < 8; seed++) {
                    const draw = generatePlannedDraw({generator: new AlgebraExpressionsGenerator(), viewSchema: entry[1], plan: result.plan,
                        sampleKey: `${target.id}#${spec.generatorId}#${entry[0].viewId}#train#question#inst:0`, seed, attempt: 1});
                    const supportedLabels: string[] = [write.viewId, parts.viewId, grouped.viewId].includes(intendedViewId)
                        ? [Scope.Base10] : [];
                    if (target.labels.includes(Area.ArithmeticExpression) || intendedViewId === write.viewId) {
                        supportedLabels.push(Scope.RationalNumbers);
                    } else if ([parts.viewId, grouped.viewId].includes(intendedViewId)) {
                        supportedLabels.push(Scope.IntegerNumbers);
                    }
                    if (target.labels.includes(Area.Division)) {
                        supportedLabels.push(Scope.IntegerDividend, Scope.SingleDigitDividend);
                        if (target.labels.includes(Area.ArithmeticExpression)) {
                            const {substitution} = draw.stub!.data as AlgebraicExpressionProblem;
                            if (substitution.bindings[0].value.denominator === 1) supportedLabels.push(
                                Scope.IntegerDivisor, Scope.SingleDigitDivisor, Scope.SingleDigitSmallestOperand, Scope.SingleDigitLargestOperand);
                            else supportedLabels.push(Scope.FractionDivisor);
                        }
                    }
                    expect(new Set(draw.labels.filter(label => !numericProfileLabels.includes(label as never) && !expressionRangeLabels.includes(label) && !operandCountLabels.includes(label as never))))
                        .toEqual(new Set([...target.labels, ...supportedLabels]));
                    expect(draw.labels.filter(label => numericProfileLabels.includes(label as never)))
                        .toHaveLength(target.labels.includes(Area.ArithmeticExpression) ? 2 : 0);
                    const data = draw.stub!.data as AlgebraicExpressionProblem;
                    if (target.labels.includes(Area.AlgebraicModeling)) expect(data.context.kind).toBe('quantitative-system');
                    if (target.labels.includes(Area.OrderOfOperations)) expect(data.substitution.precedenceWitness).not.toBeNull();
                    if (target.labels.includes(Scope.PositiveExponent)) expect(data.substitution.powerFacts.every((fact: ExactPowerFact) => fact.exponent > 0)).toBe(true);
                    expect(data.substitution.powerFacts.length > 0).toBe(target.labels.includes(Area.Exponentiation));
                }
            }
        }
    });

    it('declares exact operand occurrences for every operation and numeric grouped relation', () => {
        const leaves = (node: AlgebraicExpressionProblem['expression']): number => node.kind === 'binary'
            ? leaves(node.left) + leaves(node.right) : node.kind === 'group' ? leaves(node.expression)
                : node.kind === 'negation' ? leaves(node.operand) : node.kind === 'power' ? leaves(node.base) + 1 : 1;
        let countSelections = 0;
        for (const target of activeTargets.filter(target => sourcePrefixes.some(prefix => target.id.startsWith(prefix)))) {
            for (const entry of viewEntries) {
                const result = plan(target.id, target.labels, entry);
                if (!result.supported) continue;
                for (const selection of enumerateDependencyAuditSelections(result.plan).selections) {
                    const counts = selection.labels.filter(label => operandCountLabels.includes(label as never));
                    if (!counts.length) continue;
                    expect(counts).toHaveLength(1);
                    countSelections++;
                    const config = extractConfig(AlgebraExpressionsGeneratorSchema, selection.labels).config;
                    const expected = counts[0] === Scope.TwoOperands ? 2 : 3;
                    for (let seed = 0; seed < 16; seed++) {
                        setSeed(seed);
                        const data = new AlgebraExpressionsGenerator().generate(config)!.data;
                        expect(leaves(data.structuralExpression.expression)).toBe(expected);
                    }
                    const opposite = expected === 2 ? Scope.ThreeOperands : Scope.TwoOperands;
                    expect(plan('incorrect-operand-count', [...target.labels, opposite], entry).supported).toBe(false);
                }
            }
        }
        expect(countSelections).toBe(37);
    });

    it('keeps every numeric target and its independent polarity capabilities without an unsupported negative-plus-zero conjunction', () => {
        const targets = [...activeTargets, ...implementationTodos].filter(target => sourcePrefixes.some(prefix => target.id.startsWith(prefix))
            && target.labels.includes(Area.ArithmeticExpression));
        expect(targets).toHaveLength(6);
        let numericChoices = 0;
        for (const target of targets) {
            const entry = target.id.startsWith(sourcePrefixes[2]) ? viewEntries[2] : viewEntries[1];
            const existing = plan(target.id, target.labels, entry);
            expect(existing.supported).toBe(true);
            if (!existing.supported) throw new Error(existing.reason);
            numericChoices += enumerateDependencyAuditSelections(existing.plan).selections.length;
            expect(plan('independent-negative', [...target.labels, Scope.NumbersWithNegatives], entry).supported).toBe(true);
            expect(plan('independent-zero', [...target.labels, Scope.NumbersWithZero], entry).supported)
                .toBe(!target.labels.includes(Area.Division));
            expect(plan('unsupported-joint', [...target.labels, Scope.NumbersWithNegatives, Scope.NumbersWithZero], entry).supported).toBe(false);
        }
        expect(numericChoices).toBe(49);
    });

    it('annotates symbolic integer literals without exporting generic sign/zero classifications', () => {
        const roles = [
            {role: [Area.Term], status: 'outside_policy_scope'},
            {role: [Area.Factor], status: 'outside_policy_scope'},
            {role: [Area.Coefficient], status: 'outside_policy_scope'},
            {role: [Area.Addition], status: 'eligible'},
            {role: [Area.Multiplication], status: 'eligible'},
            {role: [Area.Division], status: 'eligible'},
            {role: [Area.GroupingSymbol, Area.Operand], status: 'outside_policy_scope'}
        ] as const;
        const evaluator = createLabelDependencyEvaluator();
        for (const {role, status} of roles) {
            const requested = [Area.AlgebraicExpression, ...role];
            const resolved = extractConfig(AlgebraExpressionsGeneratorSchema, requested);
            expect(resolved.resolvedLabels).toContain(Scope.IntegerNumbers);
            expect(resolved.resolvedLabels).not.toContain(Scope.RationalNumbers);
            expect(resolved.config.frame!.numericProfile).toBe(0);
            expect(resolved.resolvedLabels.filter(label => numericProfileLabels.includes(label as never))).toEqual([]);
            const evaluated = evaluator.evaluate([...resolved.resolvedLabels, Scope.ArabicNumerals, Scope.Base10]);
            expect(evaluated.context.status).toBe(status);
            if (status === 'eligible') {
                expect(evaluated.assessments.find(item => item.facet === 'numberKind')?.status).toBe('satisfied');
            } else {
                expect(evaluated.assessments).toEqual([]);
            }
            expect(evaluated.assessments.filter(item => ['range', 'sign', 'zero'].includes(item.facet))).toEqual([]);
            expect(evaluated.conflicts).toEqual([]);
            // Optional policy claims are permitted; this producer still emits no such unbound claims.
            const optional = evaluator.evaluate([...resolved.resolvedLabels, Scope.ArabicNumerals, Scope.Base10,
                Scope.NumbersSmaller100, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero]);
            expect(optional.context.status).toBe(status);
            expect(optional.errors).toEqual([]);
            expect(optional.conflicts).toEqual([]);
            expect(optional.assessments.filter(item => ['range', 'sign', 'zero'].includes(item.facet))).toEqual([]);
            expect(evaluated.assessments.filter(item => item.facet === 'operandCount')).toEqual(status === 'eligible'
                ? [expect.objectContaining({status: 'satisfied'})] : []);
            expect(evaluated.assessments.filter(item => item.facet === 'operandDigits')).toEqual([]);
            const stub = new AlgebraExpressionsGenerator().generate(resolved.config)!;
            const literals = (node: AlgebraicExpressionProblem['expression']): number[] => node.kind === 'number'
                ? node.value.denominator === 1 ? [node.value.numerator] : []
                : node.kind === 'binary' ? [...literals(node.left), ...literals(node.right)]
                    : node.kind === 'group' ? literals(node.expression)
                        : node.kind === 'negation' ? literals(node.operand)
                            : node.kind === 'power' ? literals(node.base) : [];
            expect(literals(stub.data.structuralExpression.expression).length).toBeGreaterThan(0);
        }
    });

    it('keeps symbolic quotient mathematics and entropy while excluding generic sign/zero requests', () => {
        const target = [...activeTargets, ...implementationTodos].find(item => item.id === '6.EE.A.2b-identify-expression-parts~2757a785')!;
        expect(target).toBeDefined();
        const result = plan(target.id, target.labels, viewEntries[1]);
        expect(result.supported).toBe(true);
        if (!result.supported) throw new Error(result.reason);
        const selections = enumerateDependencyAuditSelections(result.plan).selections;
        expect(selections).toHaveLength(1);
        expect(selections[0].labels.filter(label => numericProfileLabels.includes(label as never))).toEqual([]);
        for (const claim of numericProfileLabels) {
            expect(plan(`unsupported-quotient-${claim}`, [...target.labels, claim], viewEntries[1]).supported).toBe(false);
        }
        expect(plan('unsupported-term-zero-absence', [Area.AlgebraicExpression, Area.Term,
            Scope.NumbersWithoutZero, Ability.ConceptClassification], viewEntries[1]).supported).toBe(false);
        const generator = new AlgebraExpressionsGenerator();
        const originalConfig = {power: 'none', frame: {relation: 'symbolic-quotient', numericProfile: 0}} as const;
        for (let seed = 0; seed < 32; seed++) {
            setSeed(seed); const originalState = getRandomState();
            const originalStub = generator.generate(originalConfig)!;
            const continuation = getRandomState();
            setSeed(seed);
            const direct = extractConfig(AlgebraExpressionsGeneratorSchema, target.labels);
            expect(direct.config).toEqual(originalConfig);
            expect(direct.resolvedLabels.filter(label => numericProfileLabels.includes(label as never))).toEqual([]);
            expect(getRandomState()).toBe(originalState);
            expect(generator.generate(direct.config)).toEqual(originalStub);
            expect(getRandomState()).toBe(continuation);
            const input = {generatorSchema: AlgebraExpressionsGeneratorSchema, viewSchema: partsSchema, plan: result.plan,
                sampleKey: `${target.id}#${spec.generatorId}#${parts.viewId}#train#question#inst:0`, seed, attempt: 1};
            const resolved = resolvePlannedConfigurations(input);
            expect(resolved.generatorConfig).toEqual(originalConfig);
            expect(resolved.generatorRandomState).toBe(originalState);
            const draw = generatePlannedDraw({...input, generator});
            expect(draw.stub!.data).toEqual(originalStub.data);
            expect(getRandomState()).toBe(continuation);
            expect(originalStub.data.restrictions).toEqual([
                {kind: 'nonzero-expression', expressionNodeId: 'input-group', reason: 'division-denominator'}
            ]);
            const expression = originalStub.data.structuralExpression.expression;
            expect(expression.kind).toBe('binary');
            if (expression.kind !== 'binary' || expression.left.kind !== 'number') throw new Error('Expected literal numerator');
            expect(expression.operation).toBe('division');
            expect(draw.labels).toEqual(expect.arrayContaining([Scope.IntegerDividend, Scope.SingleDigitDividend]));
            expect(draw.labels.some(label => label.endsWith('Divisor'))).toBe(false);
            expect(expression.left.value.numerator).toBeGreaterThanOrEqual(2);
            expect(expression.left.value.numerator).toBeLessThanOrEqual(9);
            expect(expression.left.value.denominator).toBe(1);
            expect(expression.right).toMatchObject({kind: 'group', expression: {kind: 'variable'}});
        }
    });

    it('keeps explicit broad RationalNumbers requests on their original exact-rational relations', () => {
        const requested = [Scope.RationalNumbers];
        const result = planCompatibility({identity: {targetId: 'rational-context', generatorId: spec.generatorId, viewId: 'proof'},
            targetLabels: requested, generatorLabels: [], viewLabels: [], generatorRules: spec.compatibility,
            fields: normalizeSchemaChoices(AlgebraExpressionsGeneratorSchema, requested, 'generator')});
        expect(result.supported).toBe(true);
        if (!result.supported) throw new Error(result.reason);
        for (const selection of enumerateDependencyAuditSelections(result.plan).selections) {
            expect(selection.labels).toContain(Scope.RationalNumbers);
            expect(selection.labels).not.toContain(Scope.IntegerNumbers);
        }
        for (let seed = 0; seed < 32; seed++) {
            setSeed(seed);
            const resolved = extractConfig(AlgebraExpressionsGeneratorSchema, requested);
            expect(resolved.resolvedLabels).toContain(Scope.RationalNumbers);
            expect(resolved.config.frame!.relation?.startsWith('symbolic-')).toBe(false);
        }
        expect(() => extractConfig(AlgebraExpressionsGeneratorSchema,
            [Area.AlgebraicExpression, Area.Factor, Area.Coefficient])).toThrow(/cannot complete/);
    });

    it('does not let a prescribed phrase acquire hidden fallback structural or modeling claims', () => {
        const labels = [Area.AlgebraicExpression, Scope.ArabicNumerals, Ability.Formalization, Ability.TextualReception];
        const result = plan('prescribed-phrase', labels, viewEntries[0]);
        expect(result.supported).toBe(true);
        if (!result.supported) throw new Error(result.reason);
        expect(result.plan.domains.filter(domain => domain.owner === 'generator').map(domain => domain.alternatives.length)).toEqual([1, 1]);
        for (const extra of [Area.Term, Area.Factor, Area.Coefficient, Area.Addition, Area.Multiplication, Area.Division,
            Area.GroupingSymbol, Area.Operand, Area.NumericSubstitution, Area.OrderOfOperations, Area.AlgebraicModeling, Area.Exponentiation]) {
            expect(plan(`phrase-${extra}`, [...labels, extra], viewEntries[0]).supported).toBe(false);
        }
    });

    it('keeps the writer bare and rejects all generic polarity requests without narrowing its domain', () => {
        const target = activeTargets.find(target => target.id.startsWith('6.EE.A.2a-write-letter-expressions~'))!;
        const result = plan(target.id, target.labels, viewEntries[0]);
        expect(result.supported).toBe(true);
        if (!result.supported) throw new Error(result.reason);
        const selections = enumerateDependencyAuditSelections(result.plan).selections;
        expect(selections).toHaveLength(1);
        expect(selections[0].labels.filter(label => numericProfileLabels.includes(label as never))).toEqual([]);
        for (const label of numericProfileLabels) {
            expect(plan(`writer-${label}`, [...target.labels, label], viewEntries[0]).supported).toBe(false);
            expect(() => extractConfig(AlgebraExpressionsGeneratorSchema, [...target.labels, label])).toThrow();
        }
        const operations = new Set<string>();
        for (let seed = 0; seed < 64; seed++) {
            const input = {generatorSchema: AlgebraExpressionsGeneratorSchema, viewSchema: writeSchema, plan: result.plan,
                sampleKey: `${target.id}#${spec.generatorId}#${write.viewId}#train#question#inst:0`, seed, attempt: 1};
            expect(resolvePlannedConfigurations(input).generatorConfig).toEqual({power: 'none', frame: {relation: 'plain', numericProfile: 0}});
            const draw = generatePlannedDraw({...input, generator: new AlgebraExpressionsGenerator()});
            expect(draw.labels.filter(label => numericProfileLabels.includes(label as never))).toEqual([]);
            expect(draw.stub!.data.symbols[0].domain).toEqual({kind: 'rational', lower: null, upper: null, excludedValues: []});
            expect(draw.stub!.data.expression.kind).toBe('binary');
            if (draw.stub!.data.expression.kind === 'binary') operations.add(draw.stub!.data.expression.operation);
        }
        expect(operations).toEqual(new Set(['addition', 'subtraction', 'multiplication', 'division']));
    });

    it('keeps seeded concrete mathematics independent of the requested learner action', () => {
        const labels = [Area.AlgebraicExpression, Area.NumericSubstitution, Area.OrderOfOperations, Area.Exponentiation, Scope.IntegerExponent];
        setSeed(41); const first = generateWithLabels(new AlgebraExpressionsGenerator(), [...labels, Ability.ProcedureExecution]);
        setSeed(41); expect(generateWithLabels(new AlgebraExpressionsGenerator(), [...labels, Ability.Interpretation])).toEqual(first);
        expect(() => new AlgebraExpressionsGenerator().generate({})).toThrow();
    });

    it.each([Area.NumericSubstitution, Area.AlgebraicSubstitution])(
        'emits the numeric specialization while satisfying a %s request', substitution => {
            const labels = [Area.AlgebraicExpression, substitution, Area.OrderOfOperations,
                Scope.ArabicNumerals, Ability.ProcedureExecution];
            const result = plan('numeric-substitution', labels, viewEntries[3]);
            expect(result.supported).toBe(true);
            if (!result.supported) throw new Error(result.reason);
            const draw = generatePlannedDraw({generator: new AlgebraExpressionsGenerator(), viewSchema: evaluateSchema,
                plan: result.plan, sampleKey: `numeric-substitution#${spec.generatorId}#${evaluate.viewId}#train#question#inst:0`, seed: 7, attempt: 1});
            expect(draw.labels).toContain(Area.NumericSubstitution);
            expect(draw.labels).not.toContain(Area.AlgebraicSubstitution);
            expect(draw.stub!.data.substitution.bindings.length).toBeGreaterThan(0);
        }
    );
});
