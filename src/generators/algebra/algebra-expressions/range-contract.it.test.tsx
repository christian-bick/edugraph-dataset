import {Area} from 'edugraph-ts';
import {renderToStaticMarkup} from 'react-dom/server';
import {afterAll, describe, expect, it, vi} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {createGenerationSelectionReceipt, planCompatibility} from '../../../lib/compatibility.ts';
import {enumerateDependencyAuditSelections} from '../../../lib/label-dependency-audit.ts';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {generatePlannedDraw, resolvePlannedConfigurations} from '../../../lib/planned-generation.ts';
import * as rng from '../../../lib/random.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {spec as expressionSource} from '../../../spec/ccss/grade-06.ts';
import type {AlgebraicExpressionProblem, ExactSymbolicExpressionNode as Node} from '../../../types/problems.ts';
import {AlgebraExpressionPartsBody, AlgebraSubexpressionBody} from '../../../visuals/views/operations/algebra-expression-view.tsx';
import {spec as parts} from '../../../visuals/views/operations/algebra-expression-parts/spec.ts';
import {spec as grouped} from '../../../visuals/views/operations/algebra-subexpression-interpretation/spec.ts';
import {spec as writer} from '../../../visuals/views/operations/algebra-expression-write/spec.ts';
import {AlgebraExpressionsGenerator} from './generator.ts';
import {numericExpressionCaseCount, numericExpressionInputsAt, numericExpressionRangeProfiles} from './numeric-domain.ts';
import {profilesForRelation} from './numeric-profiles.ts';
import {expressionRangeLabels} from './range-profile.ts';
import {AlgebraExpressionsGeneratorSchema as schema, spec} from './spec.ts';

function quantities(data: AlgebraicExpressionProblem): number[] {
    const literals = (node: Node): number[] => node.kind === 'number' ? [node.value.numerator / node.value.denominator]
        : node.kind === 'binary' ? [...literals(node.left), ...literals(node.right)]
            : node.kind === 'group' ? literals(node.expression) : node.kind === 'negation' ? literals(node.operand) : [];
    const values = literals(data.structuralExpression.expression), relation = data.structuralRelations[0];
    if (relation.kind === 'additive-components') for (const term of relation.terms) {
        const value = data.substitution.nodeValues.find(row => row.nodeId === term.sourceNodeId)!.value;
        values.push(term.polarity * value.numerator / value.denominator);
    }
    return values;
}
const text = (markup: string) => markup.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
const plan = (id: string, labels: readonly string[], view: typeof parts | typeof grouped | typeof writer) => planCompatibility({
    identity: {targetId: id, generatorId: spec.generatorId, viewId: view.viewId}, targetLabels: labels,
    generatorLabels: spec.generalLabels, viewLabels: view.generalLabels, generatorRules: spec.compatibility,
    viewRules: view.compatibility, fields: normalizeSchemaChoices(schema, labels, 'generator')
});

describe('structural numeric range source and consumer contracts', () => {
    const numericTargets = expressionSource.filter(target => target.id.startsWith('6.EE.A.2b-') && target.labels.includes(Area.ArithmeticExpression));
    const observedNumericSelections = new Map<string, number>();
    afterAll(() => {
        expect(numericTargets).toHaveLength(6);
        expect([...observedNumericSelections.keys()].sort()).toEqual(numericTargets.map(target => target.id).sort());
        expect([...observedNumericSelections.values()].reduce((sum, count) => sum + count, 0)).toBe(49);
    });
    it.each(numericTargets)('executes direct/planned/replay numeric source $id', target => {
        const evaluator = createLabelDependencyEvaluator(), generator = new AlgebraExpressionsGenerator();
        let checked = 0;
        const view = target.id.includes('interpret-subexpressions') ? grouped : parts;
        const result = plan(target.id, target.labels, view);
        if (!result.supported) throw new Error('An existing numeric target stopped matching.');
        const enumeration = enumerateDependencyAuditSelections(result.plan);
        expect(enumeration.status).toBe('complete');
        for (const selection of enumeration.selections) {
            const sampleKey = `${target.id}#${spec.generatorId}#${view.viewId}#train#question#inst:0`, seed = 37;
            const replay = {version: 1 as const, sampleKey, seed, attempt: 1,
                selection: createGenerationSelectionReceipt(result.plan, selection.choices)};
            const input = {plan: result.plan, sampleKey, seed, attempt: 1, replay, viewSchema: {}};
            const resolved = resolvePlannedConfigurations({...input, generatorSchema: schema});
            const direct = extractConfig(schema, selection.labels).config;
            expect(direct).toEqual(resolved.generatorConfig);
            rng.setRandomState(resolved.generatorRandomState);
            const directStub = generator.generate(direct), state = rng.getRandomState();
            const draw = generatePlannedDraw({...input, generator});
            expect(draw.stub!.data).toEqual(directStub!.data);
            expect(rng.getRandomState()).toBe(state);
            expect(generatePlannedDraw({...input, generator})).toEqual(draw);
            if (!direct.frame?.range) throw new Error('Numeric structural selections must resolve a range.');
            const {range} = direct.frame;
            const data = draw.stub!.data as AlgebraicExpressionProblem;
            expect(hasCanonicalRangeWitness(quantities(data), range)).toBe(true);
            const evaluated = evaluator.evaluate(draw.labels);
            expect(evaluated.errors).toEqual([]);
            expect(evaluated.conflicts).toEqual([]);
            expect(evaluated.assessments.filter(item => item.status === 'missing')).toEqual([]);
            for (const isSolutionView of [false, true]) {
                const markup = renderToStaticMarkup(view === grouped ? <AlgebraSubexpressionBody data={data} isSolutionView={isSolutionView} />
                    : <AlgebraExpressionPartsBody data={data} isSolutionView={isSolutionView} />);
                expect(markup).toContain('data-frame-kind="numeric"');
                expect(markup).not.toMatch(/algebra-calculation|algebra-final-value|data-symbol-id/);
                expect(markup.includes('data-role="algebra-response"')).toBe(!isSolutionView);
            }
            checked++;
        }
        observedNumericSelections.set(target.id, checked);
    });

    it('keeps all eight unbound symbolic and writing selections unranged without a domain prohibition', () => {
        const targets = expressionSource.filter(target => (target.id.startsWith('6.EE.A.2a-') || target.id.startsWith('6.EE.A.2b-'))
            && target.labels.includes(Area.AlgebraicExpression));
        expect(targets).toHaveLength(8);
        const evaluator = createLabelDependencyEvaluator();
        for (const target of targets) {
            const view = target.id.startsWith('6.EE.A.2a-') ? writer : target.id.includes('interpret-subexpressions') ? grouped : parts;
            const result = plan(target.id, target.labels, view);
            if (!result.supported) throw new Error('A symbolic source stopped matching.');
            const selection = enumerateDependencyAuditSelections(result.plan).selections;
            expect(selection).toHaveLength(1);
            expect(extractConfig(schema, selection[0]!.labels).config.frame!.numericProfile).toBe(0);
            expect(selection[0]!.labels.some(label => expressionRangeLabels.includes(label))).toBe(false);
            const evaluated = evaluator.evaluate(selection[0]!.labels);
            expect(evaluated.assessments.some(item => item.facet === 'range')).toBe(false);
            expect(evaluated.assessments.filter(item => item.status === 'missing')).toEqual([]);
            expect(evaluated.conflicts).toEqual([]);
            const optionalRange = numericExpressionRangeProfiles[0]!.labels;
            const supplied = evaluator.evaluate([...selection[0]!.labels, ...optionalRange]);
            expect(supplied.errors).toEqual([]);
            expect(supplied.conflicts).toEqual([]);
            expect(supplied.assessments.some(item => item.facet === 'range')).toBe(false);
            // Global permission does not add a range capability to this unbound producer.
            expect(plan('unsupported-symbolic-bound', [...target.labels, ...optionalRange], view).supported).toBe(false);
        }
    });

    it('preserves canonical quantities at every pool boundary without exposing unused evaluation totals', () => {
        const generator = new AlgebraExpressionsGenerator(), draw = vi.spyOn(rng, 'random');
        let projections = 0;
        try {
            for (const relation of ['numeric-terms', 'numeric-factors', 'numeric-sum', 'numeric-product', 'numeric-quotient', 'numeric-grouped'] as const)
                for (const numericProfile of profilesForRelation(relation)) for (const {range} of numericExpressionRangeProfiles) {
                    for (const divisor of relation === 'numeric-quotient' ? ['integer', 'fraction'] as const : [undefined]) {
                        const count = numericExpressionCaseCount(relation, numericProfile, range, divisor);
                        if (!count) continue;
                        for (const index of new Set([0, Math.floor(count / 2), count - 1])) {
                            draw.mockClear().mockReturnValue((index + 0.5) / count);
                            const data = generator.generate({power: 'none', frame: {relation, numericProfile: numericProfile, range, divisor}})!.data;
                            expect(hasCanonicalRangeWitness(quantities(data), range)).toBe(true);
                            expect(draw).toHaveBeenCalledTimes(1);
                            for (const isSolutionView of [false, true]) {
                                const markup = renderToStaticMarkup(relation === 'numeric-grouped'
                                    ? <AlgebraSubexpressionBody data={data} isSolutionView={isSolutionView} />
                                    : <AlgebraExpressionPartsBody data={data} isSolutionView={isSolutionView} />);
                                expect(markup).not.toMatch(/NaN|undefined|algebra-final-value|algebra-calculation/);
                                projections++;
                            }
                        }
                    }
                }
            expect(projections).toBe(294);
        } finally { draw.mockRestore(); }
        const range = createCanonicalNumericRange(10, 5), count = numericExpressionCaseCount('numeric-product', 1, range);
        const index = Array.from({length: count}, (_, index) => index).find(index => {
            const inputs = numericExpressionInputsAt('numeric-product', 1, range, index);
            return inputs.a === 9 && inputs.b === 6 && inputs.input.numerator === 8 && inputs.input.denominator === 1;
        })!;
        const forced = vi.spyOn(rng, 'random').mockReturnValue((index + 0.5) / count);
        try {
            const data = generator.generate({power: 'none', frame: {relation: 'numeric-product', numericProfile: 1, range}})!.data;
            expect(data.substitution.finalValue.numerator).toBe(126);
            const solution = text(renderToStaticMarkup(<AlgebraExpressionPartsBody data={data} isSolutionView />));
            expect(solution).toContain('9 × ( 8 + 6 )');
            expect(solution).not.toContain('126');
            expect(quantities(data)).toEqual([9, 8, 6]);
        } finally { forced.mockRestore(); }
    });
});
