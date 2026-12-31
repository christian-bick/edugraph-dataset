import {divisionBindingSelections, divisionFixtureConfig} from '../../../generators/fraction/fraction-division-relations/range-fixtures.ts';
import {fileURLToPath} from 'node:url';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {afterAll, beforeAll, describe, expect, it, vi} from 'vitest';
import {Ability, Area, Scope} from 'edugraph-ts';
import {FractionDivisionRelationsGenerator} from '../../../generators/fraction/fraction-division-relations/generator.ts';
import {generateQuotientFixture} from '../../../generators/fraction/fraction-quotient-fixtures.ts';
import {createGenerationSelectionReceipt} from '../../../lib/compatibility.ts';
import {enumerateDependencyAuditSelections} from '../../../lib/label-dependency-audit.ts';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {matchTarget} from '../../../lib/matching.ts';
import {loadGeneratorModelCatalog, loadViewModelCatalog} from '../../../lib/model-catalog.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {setSeed} from '../../../lib/random.ts';
import {spec as unitFractionDivisionSource} from '../../../spec/ccss/grade-05.ts';
import {spec as generalFractionDivisionSource} from '../../../spec/ccss/grade-06.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {FractionDivisionRelationProblem, FractionQuotientProblem, ViewTypeMap} from '../../../types/problems.ts';
import {GeneralFractionDivisionBody} from './fraction-division-view.tsx';

const cases = [
    {oldId: 'fractions-division-execution', newId: 'fractions-general-division-execution',
        task: 'division-execution', ability: Ability.ProcedureExecution, targetPrefix: '6.NS.A.1-fraction-division-execution~'},
    {oldId: 'fractions-division-interpretation', newId: 'fractions-general-division-interpretation',
        task: 'division-interpretation', ability: Ability.Interpretation, targetPrefix: '6.NS.A.1-fraction-division-interpretation~'},
    {oldId: 'fractions-division-inverse-explanation', newId: 'fractions-general-division-inverse-explanation',
        task: 'division-inverse-explanation', ability: Ability.ProcedureUnderstanding, targetPrefix: '6.NS.A.1-fraction-division-inverse-explanation~'},
    {oldId: 'fractions-division-story-creation', newId: 'fractions-general-division-story-creation',
        task: 'division-story-creation', ability: Ability.TextualArticulation, targetPrefix: '6.NS.A.1-fraction-division-story-creation~'}
] as const;
type GeneralId = typeof cases[number]['newId'];
type QuotientId = typeof cases[number]['oldId'];
type Renderer<T> = (data: T, solution: boolean) => string;
type Renderers = {general: Renderer<FractionDivisionRelationProblem>; quotient: Renderer<FractionQuotientProblem>};
const projectionProfiles = ['fraction-by-fraction-proper', 'fraction-by-fraction-improper',
    'fraction-by-integer-proper', 'fraction-by-integer-improper',
    'integer-by-fraction-proper', 'integer-by-fraction-improper'] as const;
type ProjectionProfile = typeof projectionProfiles[number];
type ProjectionFixture = Readonly<{
    data: FractionDivisionRelationProblem;
    groupCountProfile: 'zero' | 'positive';
}>;
let renderers: Record<GeneralId, Renderers>;
let generators: Awaited<ReturnType<typeof loadGeneratorModelCatalog>>;
let views: Awaited<ReturnType<typeof loadViewModelCatalog>>;

const payload = <T extends GeneralId | QuotientId>(viewId: T, data: ViewTypeMap[T], isSolutionView: boolean):
    ViewRenderPayload<T> => ({viewId, problem: {type: 'fraction', data, labels: []},
    targetLabels: [], isSolutionView, seed: 42});

beforeAll(async () => {
    vi.stubGlobal('window', {});
    const [execution, interpretation, inverse, story, oldExecution, oldInterpretation, oldInverse, oldStory,
        generatorCatalog, viewCatalog] = await Promise.all([
        import('./fractions-general-division-execution/view.tsx'), import('./fractions-general-division-interpretation/view.tsx'),
        import('./fractions-general-division-inverse-explanation/view.tsx'), import('./fractions-general-division-story-creation/view.tsx'),
        import('./fractions-division-execution/view.tsx'), import('./fractions-division-interpretation/view.tsx'),
        import('./fractions-division-inverse-explanation/view.tsx'), import('./fractions-division-story-creation/view.tsx'),
        loadGeneratorModelCatalog(undefined, undefined, new Map(['fraction-division-relations', 'fraction-quotient-model'].map(id =>
            [id, fileURLToPath(new URL(`../../../generators/fraction/${id}/spec.ts`, import.meta.url))]))),
        loadViewModelCatalog(undefined, undefined, new Map(cases.flatMap(entry => [entry.oldId, entry.newId]).map(id =>
            [id, fileURLToPath(new URL(`./${id}/spec.ts`, import.meta.url))])))
    ]);
    // Each adapter constructs its exact named payload. The test matrix never widens
    // a production Core to an unknown-payload component or a valid-family union.
    renderers = {
        'fractions-general-division-execution': {
            general: (data, solution) => renderToStaticMarkup(createElement(execution.FractionsGeneralDivisionExecutionCore,
                {payload: payload('fractions-general-division-execution', data, solution)})),
            quotient: (data, solution) => renderToStaticMarkup(createElement(oldExecution.FractionsDivisionExecutionCore,
                {payload: payload('fractions-division-execution', data, solution)}))
        },
        'fractions-general-division-interpretation': {
            general: (data, solution) => renderToStaticMarkup(createElement(interpretation.FractionsGeneralDivisionInterpretationCore,
                {payload: payload('fractions-general-division-interpretation', data, solution)})),
            quotient: (data, solution) => renderToStaticMarkup(createElement(oldInterpretation.FractionsDivisionInterpretationCore,
                {payload: payload('fractions-division-interpretation', data, solution)}))
        },
        'fractions-general-division-inverse-explanation': {
            general: (data, solution) => renderToStaticMarkup(createElement(inverse.FractionsGeneralDivisionInverseExplanationCore,
                {payload: payload('fractions-general-division-inverse-explanation', data, solution)})),
            quotient: (data, solution) => renderToStaticMarkup(createElement(oldInverse.FractionsDivisionInverseExplanationCore,
                {payload: payload('fractions-division-inverse-explanation', data, solution)}))
        },
        'fractions-general-division-story-creation': {
            general: (data, solution) => renderToStaticMarkup(createElement(story.FractionsGeneralDivisionStoryCreationCore,
                {payload: payload('fractions-general-division-story-creation', data, solution)})),
            quotient: (data, solution) => renderToStaticMarkup(createElement(oldStory.FractionsDivisionStoryCreationCore,
                {payload: payload('fractions-division-story-creation', data, solution)}))
        }
    };
    generators = generatorCatalog;
    views = viewCatalog;
});
afterAll(() => vi.unstubAllGlobals());

describe('supplied general division model migrations', () => {
    describe.each(cases)('$newId model projections', entry => {
        let fixtures: ReadonlyMap<ProjectionProfile, readonly ProjectionFixture[]>;

        beforeAll(() => {
            // Generate the original 176 seeded draws once per leaf. Rendering is
            // partitioned by mathematical profile without sharing test mutations.
            fixtures = new Map(projectionProfiles.map(operandProfile => {
                const profileFixtures: ProjectionFixture[] = [];
                for (const groupCountProfile of operandProfile === 'fraction-by-integer-proper'
                    ? ['zero'] as const : ['zero', 'positive'] as const) for (const withEquation of [false, true]) {
                    for (const withMultiplication of [false, true]) for (let seed = 0; seed < 4; seed++) {
                        setSeed(`division-model-split-${operandProfile}-${withEquation}-${withMultiplication}-${seed}`);
                        const {data} = new FractionDivisionRelationsGenerator().generate(divisionFixtureConfig(operandProfile, groupCountProfile, withEquation, withMultiplication));
                        profileFixtures.push({data, groupCountProfile});
                    }
                }
                return [operandProfile, Object.freeze(profileFixtures)] as const;
            }));
        });

        it('retains its schema and complete context and dividend support', () => {
            const view = views.find(candidate => candidate.viewId === entry.newId)!;
            expect(view.problemType).toBe('FractionDivisionRelationProblem');
            expect(view.schema).toEqual({});
            expect(view.generalLabels).toEqual([entry.ability, Scope.ArabicNumerals, Scope.Base10,
                Scope.Numberline, Scope.SingleFrameOfReference, Scope.BarModel]);
            expect(view.spec).not.toHaveProperty('inferredLabels');
            const allFixtures = [...fixtures.values()].flat();
            expect(allFixtures).toHaveLength(176);
            expect(new Set(allFixtures.map(({data}) => data.context.kind)))
                .toEqual(new Set(['sharing', 'measured-groups', 'rectangle']));
            expect(new Set(allFixtures.map(({data}) => data.dividend.numerator === 0 ? 'zero' : 'positive')))
                .toEqual(new Set(['zero', 'positive']));
        });

        it.each(projectionProfiles)('%s preserves its complete model and both-mode projection', operandProfile => {
            const profileFixtures = fixtures.get(operandProfile)!;
            expect(profileFixtures).toHaveLength(operandProfile === 'fraction-by-integer-proper' ? 16 : 32);
            for (const {data, groupCountProfile} of profileFixtures) {
                expect(data.model.completeGroups === 0).toBe(groupCountProfile === 'zero');
                for (const solution of [false, true]) {
                    const markup = renderers[entry.newId].general(data, solution);
                    expect(markup).toBe(renderToStaticMarkup(createElement(GeneralFractionDivisionBody,
                        {data, isSolutionView: solution, task: entry.task})));
                    expect(markup).toMatch(/<line x1="32" x2="732" y1="38" y2="38"/);
                    expect(/<text[^>]*x="32"[^>]*>0<\/text>/.test(markup)).toBe(groupCountProfile === 'zero');
                    expect(markup).toMatch(/<text[^>]*>1<\/text>/);
                    expect(markup).toContain(solution ? `The numerical model has ${data.model.completeGroups} complete divisor-sized`
                        : 'Use the count of complete divisor-sized groups');
                    const parts = [...markup.matchAll(/<rect[^>]* y="83" width="([^"]+)" height="29" fill="([^"]+)"/g)];
                    expect(parts).toHaveLength(data.model.coverageTicks);
                    expect(parts.filter(part => part[2] === '#a5b4fc')).toHaveLength(data.model.dividendTicks);
                    for (const part of parts) expect(Number(part[1])).toBeCloseTo(700 / data.model.coverageTicks, 12);
                    expect(markup.match(/ y="219" width="[^"]+" height="27"/g)).toHaveLength(data.model.divisorTicks);
                }
            }
        });
    });

    it.each(cases)('$newId and $oldId reject the other valid named payload family in both modes', entry => {
        const general = new FractionDivisionRelationsGenerator().generate(divisionFixtureConfig('fraction-by-fraction-proper', 'zero', false, false)).data;
        const quotient = generateQuotientFixture('unit-divisor-basic', 'zero', 5).data;
        for (const solution of [false, true]) {
            // @ts-expect-error An adversarial legacy fixture violates the general-only adapter contract.
            expect(() => renderers[entry.newId].general(quotient, solution)).toThrow(/Validation Error/);
            // @ts-expect-error An adversarial general fixture violates the quotient-only adapter contract.
            expect(() => renderers[entry.newId].quotient(general, solution)).toThrow(/Validation Error/);
        }
    });

    it.each(cases)('$newId retains three real targets, thirty-eight range selections and replay ownership', entry => {
        const generator = generators.find(candidate => candidate.generatorId === 'fraction-division-relations')!;
        const generalView = views.find(candidate => candidate.viewId === entry.newId)!;
        const quotientView = views.find(candidate => candidate.viewId === entry.oldId)!;
        expect(quotientView.problemType).toBe(entry.oldId === 'fractions-division-execution'
            || entry.oldId === 'fractions-division-interpretation'
            ? 'FractionPartitionQuotientProblem' : 'FractionSharingQuotientProblem');
        const targets = generalFractionDivisionSource.filter(target => target.id.startsWith(entry.targetPrefix));
        expect(targets).toHaveLength(3);
        const evaluator = createLabelDependencyEvaluator();
        let checked = 0;
        for (const target of targets) {
            const result = matchTarget(target, generator, generalView);
            expect(result.matched).toBe(true);
            expect(matchTarget(target, generator, quotientView)).toEqual({matched: false, reason: 'incompatible-type'});
            if (!result.matched) throw new Error(result.reason);
            const selections = enumerateDependencyAuditSelections(result.plan);
            expect(selections.status).toBe('complete');
            const originalBindings = divisionBindingSelections(selections.selections);
            expect(originalBindings).toHaveLength(target.labels.includes(Scope.IntegerDivisor) ? 11
                : target.labels.includes(Scope.FractionDividend) ? 14 : 13);
            for (const selection of originalBindings) {
                checked++;
                const evaluation = evaluator.evaluate(selection.labels);
                expect(evaluation.conflicts).toEqual([]);
                expect(evaluation.assessments.find(assessment => assessment.facet === 'zero')?.status).toBe('satisfied');
                for (const mode of ['question', 'solution']) {
                    const sampleKey = `${target.id}#fraction-division-relations#${entry.newId}#train#${mode}#inst:0`;
                    const replay = {version: 1 as const, sampleKey, seed: 17, attempt: 1,
                        selection: createGenerationSelectionReceipt(result.plan, selection.choices)};
                    const input = {generator: new FractionDivisionRelationsGenerator(), viewSchema: generalView.schema,
                        plan: result.plan, sampleKey, seed: 17, attempt: 1, replay};
                    const draw = generatePlannedDraw(input);
                    expect(draw.stub).not.toBeNull();
                    expect(draw.stub!.data.kind).toBe('fraction-division-relation');
                    expect(draw.labels).toEqual(expect.arrayContaining([Scope.Numberline, Scope.SingleFrameOfReference, Scope.BarModel,
                        draw.stub!.data.model.completeGroups === 0 ? Scope.NumbersWithZero : Scope.NumbersWithoutZero]));
                    expect(draw.replay).toEqual(replay);
                    expect(generatePlannedDraw(input)).toEqual(draw);
                    expect(() => generatePlannedDraw({...input,
                        sampleKey: sampleKey.replace(entry.newId, entry.oldId)})).toThrow(/does not belong/);
                }
            }
        }
        expect(checked).toBe(38);
    }, 30_000);

    it('retains eight non-unit legacy routes with nine zero and thirty-six nonzero range choices', () => {
        const generator = generators.find(entry => entry.generatorId === 'fraction-quotient-model')!;
        let withZero = 0, withoutZero = 0, tuples = 0;
        for (const entry of cases) {
            const view = views.find(candidate => candidate.viewId === entry.oldId)!;
            const wrongView = views.find(candidate => candidate.viewId === entry.newId)!;
            for (const target of [...unitFractionDivisionSource, ...generalFractionDivisionSource]) {
                const result = matchTarget(target, generator, view);
                if (!result.matched) continue;
                tuples++;
                const selections = enumerateDependencyAuditSelections(result.plan);
                expect(selections.status).toBe('complete');
                const originalBindings = new Map(selections.selections.map(({labels}) => [
                    JSON.stringify(labels.filter(label => label === Area.Equation || label === Area.Multiplication
                        || label === Scope.NumbersWithZero || label === Scope.NumbersWithoutZero || /NumbersSmaller\d+$/.test(label))),
                    labels.includes(Scope.NumbersWithZero)
                ]));
                for (const zero of originalBindings.values()) {
                    withZero += Number(zero);
                    withoutZero += Number(!zero);
                }
                expect(matchTarget(target, generator, wrongView)).toEqual({matched: false, reason: 'incompatible-type'});
            }
        }
        // Unit-dividend lineages now belong to their partition/sharing producers
        // and are verified in fraction-unit-sharing-contracts.it.test.tsx.
        // Each excluded inverse-only binding removes its one zero and four nonzero bands.
        // The inverse explanation keeps those bindings because its prompt assesses the check.
        expect({tuples, withZero, withoutZero}).toEqual({tuples: 8, withZero: 9, withoutZero: 36});
    });
});
