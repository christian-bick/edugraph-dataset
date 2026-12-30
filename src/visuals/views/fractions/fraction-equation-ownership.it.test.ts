import {beforeAll, describe, expect, it} from 'vitest';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {Area, Scope} from 'edugraph-ts';
import {FractionArithmeticGenerator} from '../../../generators/fraction/fraction-arithmetic/generator.ts';
import {FractionArithmeticGeneratorSchema, type FractionArithmeticTaskConfig} from '../../../generators/fraction/fraction-arithmetic/spec.ts';
import {loadGeneratorModelCatalog, loadViewModelCatalog} from '../../../lib/model-catalog.ts';
import {loadMatchingTargets} from '../../../lib/spec-validator.ts';
import {matchTargets, type MatchTuple} from '../../../lib/matching.ts';
import {enumerateDependencyAuditSelections} from '../../../lib/label-dependency-audit.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {presentFractionArithmeticProblem} from './fraction-arithmetic-presentation.ts';

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const views = [
    {id: 'fractions-interpretation-model', presentation: 'interpretation', equation: true},
    {id: 'fractions-understanding-model', presentation: 'understanding', equation: true},
    {id: 'fractions-operation-model', presentation: 'execution-model', equation: false},
    {id: 'fractions-word-problem', presentation: 'execution-word', equation: false}
] as const;
const generator = new FractionArithmeticGenerator();
const taskByNumberProfile = new Map<string, FractionArithmeticTaskConfig>();
let targets: Awaited<ReturnType<typeof loadMatchingTargets>>;
let tuples: MatchTuple[];
let generatorModels: Awaited<ReturnType<typeof loadGeneratorModelCatalog>>;
let viewModels: Awaited<ReturnType<typeof loadViewModelCatalog>>;

beforeAll(async function loadStandardTargets() {
    targets = await loadMatchingTargets('ccss');
});
beforeAll(async function loadSelectedCatalogs() {
    [generatorModels, viewModels] = await Promise.all([
        loadGeneratorModelCatalog(undefined, undefined, new Map([
            ['fraction-arithmetic', resolve(root, 'src/generators/fraction/fraction-arithmetic/spec.ts')]
        ])),
        loadViewModelCatalog(undefined, undefined, new Map(views.map(view =>
            [view.id, resolve(root, `src/visuals/views/fractions/${view.id}/spec.ts`)])))
    ]);
});
beforeAll(function matchStandardTargets() {
    tuples = matchTargets(targets, generatorModels, viewModels).tuples;
});

describe('fraction equation ownership in real matched tasks', () => {
    it('retains the interpretation and story requests that require a shared whole', () => {
        const sharedWhole = tuples.filter(({target}) => target.labels.includes(Scope.SingleFrameOfReference));
        expect(sharedWhole.filter(tuple => tuple.viewId === 'fractions-interpretation-model')).toHaveLength(2);
        expect(sharedWhole.filter(tuple => tuple.viewId === 'fractions-word-problem')).toHaveLength(8);
    });

    it.each(views)('$id owns Equation exactly when its projection interprets or constructs the relation', view => {
        const selected = tuples.filter(tuple => tuple.viewId === view.id);
        const consumer = viewModels.find(model => model.viewId === view.id)!;
        const generatorModel = generatorModels[0];
        expect(selected.length).toBeGreaterThan(0);
        expect(generatorModel.spec.generalLabels).not.toContain(Area.Equation);
        for (const tuple of selected) {
            const enumeration = enumerateDependencyAuditSelections(tuple.plan);
            expect(enumeration.status).toBe('complete');
            const numberChoices = tuple.plan.domains.find(domain => domain.owner === 'generator' && domain.field === 'numberProfile')!;
            const profiles = new Map(numberChoices.alternatives.map(alternative => [alternative.id, alternative]));
            const tasks = new Map<FractionArithmeticTaskConfig, typeof enumeration.selections[number]>();
            for (const selection of enumeration.selections) {
                expect(selection.labels.includes(Area.Equation)).toBe(view.equation);
                const sharedWhole = (view.presentation === 'interpretation' || view.presentation === 'execution-word')
                    && !selection.labels.includes(Area.Multiplication);
                expect(selection.labels.includes(Scope.SingleFrameOfReference)).toBe(sharedWhole);
                expect(selection.labels).not.toContain(Scope.MultipleFramesOfReference);
                const choice = selection.choices.find(binding => binding.owner === 'generator' && binding.field === 'numberProfile')!;
                let task = taskByNumberProfile.get(choice.alternativeId);
                if (task === undefined) {
                    const profile = profiles.get(choice.alternativeId)!;
                    task = FractionArithmeticGeneratorSchema.numberProfile[1]([...profile.labels])!.task;
                    taskByNumberProfile.set(choice.alternativeId, task);
                }
                if (!tasks.has(task)) tasks.set(task, selection);
            }
            // Numeric refinements share a renderer contract. Replay one selection from each mathematical task.
            for (const selection of tasks.values()) {
                const sampleKey = `${tuple.target.id}#fraction-arithmetic#${view.id}#train#question#inst:0`;
                const draw = generatePlannedDraw({generator, generatorSpec: generatorModel.spec,
                    viewSchema: consumer.schema, viewSpec: consumer.spec, plan: tuple.plan,
                    sampleKey, attempt: 1, seed: 7, replay: {version: 1, sampleKey, attempt: 1, seed: 7,
                        selection: {version: tuple.plan.version, planHash: tuple.plan.hash,
                            variantHash: selection.variantHash, choices: selection.choices}}});
                expect(draw.stub).not.toBeNull();
                const projected = presentFractionArithmeticProblem(draw.stub!.data, view.presentation);
                expect(projected, `${view.id}/${tuple.target.id}`).not.toBeNull();
                expect(draw.labels.includes(Area.Equation)).toBe(view.equation);
                expect(draw.labels.includes(Scope.SingleFrameOfReference)).toBe(
                    (view.presentation === 'interpretation' || view.presentation === 'execution-word')
                    && draw.stub!.data.operation !== 'multiplication');
                if (view.presentation === 'interpretation') {
                    expect(['interpret-operation', 'unit-fraction-multiple']).toContain(projected!.task);
                } else if (view.presentation === 'understanding') {
                    expect(['decompose', 'whole-number-fraction-product']).toContain(projected!.task);
                }
            }
        }
    }, 30_000);
});
