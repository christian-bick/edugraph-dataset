import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {Area, Scope} from 'edugraph-ts';
import {FractionQuotientModelGenerator} from '../../../generators/fraction/fraction-quotient-model/generator.ts';
import {FractionUnitPartitionModelGenerator} from '../../../generators/fraction/fraction-unit-partition-model/generator.ts';
import {FractionUnitSharingRelationsGenerator} from '../../../generators/fraction/fraction-unit-sharing-relations/generator.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import {loadGeneratorModelCatalog, loadViewModelCatalog} from '../../../lib/model-catalog.ts';
import {loadMatchingTargets} from '../../../lib/spec-validator.ts';
import {matchTargets, type MatchTuple} from '../../../lib/matching.ts';
import {createGenerationSelectionReceipt} from '../../../lib/compatibility.ts';
import {enumerateDependencyAuditSelections, type DependencyAuditSelection} from '../../../lib/label-dependency-audit.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {getRandomState} from '../../../lib/random.ts';
import {FractionQuotientBody} from './fraction-quotient-view.tsx';

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const consumers = [
    {id: 'fractions-division-interpretation', task: 'division-interpretation'},
    {id: 'fractions-division-story-creation', task: 'division-story-creation'}
] as const;
const generators = new Map<string, ProblemGenerator>([
    ['fraction-quotient-model', new FractionQuotientModelGenerator()],
    ['fraction-unit-partition-model', new FractionUnitPartitionModelGenerator()],
    ['fraction-unit-sharing-relations', new FractionUnitSharingRelationsGenerator()]
]);
const tupleKey = (tuple: MatchTuple) => `${tuple.target.id}#${tuple.generatorId}#${tuple.viewId}`;

describe('fraction quotient Equation projection boundaries', () => {
    it('retains every route and the same visible mathematics through existing non-Equation alternatives', async () => {
        const [targets, producers, views] = await Promise.all([
            loadMatchingTargets('ccss'),
            loadGeneratorModelCatalog(undefined, undefined, new Map([...generators.keys()].map(id =>
                [id, resolve(root, `src/generators/fraction/${id}/spec.ts`)]))),
            loadViewModelCatalog(undefined, undefined, new Map(consumers.map(view =>
                [view.id, resolve(root, `src/visuals/views/fractions/${view.id}/spec.ts`)])))
        ]);
        const previous = matchTargets(targets, producers, views.map(view => ({...view,
            spec: {...view.spec, compatibility: []}}))).tuples;
        const current = matchTargets(targets, producers, views).tuples;
        expect(current.map(tupleKey).sort()).toEqual(previous.map(tupleKey).sort());
        const counts = new Map(consumers.map(view => [view.id, 0]));
        for (const prior of previous) {
            const next = current.find(tuple => tupleKey(tuple) === tupleKey(prior))!;
            const alternatives = enumerateDependencyAuditSelections(next.plan);
            expect(alternatives.status).toBe('complete');
            expect(alternatives.selections.every(selection => !selection.labels.includes(Area.Equation))).toBe(true);
            if (next.viewId === 'fractions-division-interpretation' || next.target.labels.includes(Scope.IntegerDividend)) {
                expect(alternatives.selections.every(selection => !selection.labels.includes(Area.Multiplication))).toBe(true);
            }
            const original = enumerateDependencyAuditSelections(prior.plan);
            expect(original.status).toBe('complete');
            const view = views.find(view => view.viewId === prior.viewId)!;
            const producer = producers.find(producer => producer.generatorId === prior.generatorId)!;
            const consumer = consumers.find(view => view.id === prior.viewId)!;
            const task = consumer.task;
            const draw = (tuple: MatchTuple, selection: DependencyAuditSelection) => {
                const sampleKey = `${tuple.target.id}#${tuple.generatorId}#${tuple.viewId}#train#question#inst:0`;
                return generatePlannedDraw({generator: generators.get(tuple.generatorId)!,
                    generatorSpec: producer.spec, viewSchema: view.schema, viewSpec: view.spec, plan: tuple.plan,
                    sampleKey, attempt: 1, seed: 7, replay: {version: 1, sampleKey, attempt: 1, seed: 7,
                        selection: createGenerationSelectionReceipt(tuple.plan, selection.choices)}});
            };
            for (const selection of original.selections.filter(selection => selection.labels.includes(Area.Equation))) {
                const expected = selection.labels.filter(label => label !== Area.Equation);
                const replacement = alternatives.selections.find(selection => JSON.stringify(selection.labels) === JSON.stringify(expected));
                expect(replacement).toBeDefined();
                const oldDraw = draw(prior, selection), oldState = getRandomState();
                const newDraw = draw(next, replacement!);
                expect(getRandomState()).toBe(oldState);
                expect(oldDraw.stub).not.toBeNull();
                expect(newDraw.stub).not.toBeNull();
                const {equationWitness, ...math} = oldDraw.stub!.data;
                expect(equationWitness).toBeDefined();
                expect(newDraw.stub!.data).toEqual(math);
                for (const isSolutionView of [false, true]) {
                    const markup = (data: typeof math) => renderToStaticMarkup(
                        <FractionQuotientBody data={data} task={task} isSolutionView={isSolutionView} />);
                    expect(markup(newDraw.stub!.data)).toBe(markup(oldDraw.stub!.data));
                }
                counts.set(consumer.id, counts.get(consumer.id)! + 1);
            }
        }
        expect(counts.get('fractions-division-interpretation')).toBeGreaterThanOrEqual(9);
        expect(counts.get('fractions-division-story-creation')).toBeGreaterThanOrEqual(7);
    });
});
