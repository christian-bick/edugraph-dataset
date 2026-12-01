import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {afterAll, beforeAll, describe, expect, it, vi} from 'vitest';
import {Ability, Area} from 'edugraph-ts';
import {computeContentFingerprint, computeTaskFingerprint, isValTuple, type GeneratorCatalogEntry, type ViewCatalogEntry} from './generation.ts';
import {generateModuleSamples, type SampleFingerprintIndex} from './generation-orchestration.ts';
import {matchTargets} from './matching.ts';
import {getRandomState, setSeed} from './random.ts';
import {MeasurementLinePlotProblemsGenerator} from '../generators/statistics/measurement-line-plot-problems/generator.ts';
import {measurementLinePlotProfiles} from '../generators/statistics/measurement-line-plot-problems/profiles.ts';
import {measurementLinePlotIdentityData, measurementLinePlotIdentityVersion} from '../generators/statistics/measurement-line-plot-identity.ts';
import {cases, fixtureFor} from '../visuals/views/data/measurement-line-plot-problems/fixtures.ts';
import type {MeasurementLinePlotFractionProblem} from '../types/problems.ts';
import type {ViewRenderPayload} from '../types/ml-engine.ts';

let Core: typeof import('../visuals/views/data/measurement-line-plot-problems/view.tsx').MeasurementLinePlotProblemsCore;
beforeAll(async () => {
    vi.stubGlobal('window', {});
    Core = (await import('../visuals/views/data/measurement-line-plot-problems/view.tsx')).MeasurementLinePlotProblemsCore;
});
afterAll(() => vi.unstubAllGlobals());
const reverse = (data: MeasurementLinePlotFractionProblem): MeasurementLinePlotFractionProblem =>
    ({...data, observationNumerators: [...data.observationNumerators].reverse() as [number, number, number, number, number]});
function question(data: MeasurementLinePlotFractionProblem): string {
    const payload: ViewRenderPayload<'measurement-line-plot-problems'> = {
        problem: {type: 'statistics', data, labels: []}, viewId: 'measurement-line-plot-problems',
        targetLabels: [], isSolutionView: false, seed: 3
    };
    return renderToStaticMarkup(createElement(Core, {config: {}, payload}));
}

describe('beaker observation identity', () => {
    it.each(cases)('gives identical $operation / 1/$denominator questions the same content and task identity', ({denominator, operation}) => {
        const original = fixtureFor(denominator, operation), permuted = reverse(original);
        expect(permuted.observationNumerators).not.toEqual(original.observationNumerators);
        expect(question(permuted)).toBe(question(original));
        expect(computeContentFingerprint(permuted)).toBe(computeContentFingerprint(original));
        expect(computeTaskFingerprint(permuted, {})).toBe(computeTaskFingerprint(original, {}));
    });

    it('retains multiplicity, notation, relation fields, operand order and view configuration', () => {
        const original = fixtureFor(8, 'addition');
        const changed = [
            {...original, observationNumerators: [8, 9, 9, 10, 12]},
            {...original, denominator: 4},
            {...original, unit: 'litre'},
            {...original, relation: {...original.relation, resultNumerator: 18}},
            {...original, relation: {...original.relation, operandNumerators: [9, 8]}},
            {...original, relation: {operation: 'subtraction', minuendNumerator: 12, subtrahendNumerator: 9, resultNumerator: 3}}
        ];
        for (const data of changed) {
            expect(computeContentFingerprint(data)).not.toBe(computeContentFingerprint(original));
            expect(computeTaskFingerprint(data, {})).not.toBe(computeTaskFingerprint(original, {}));
        }
        expect(computeTaskFingerprint(original, {unknown: 'total'})).not.toBe(computeTaskFingerprint(original, {unknown: 'operand'}));
    });

    it('does not normalize another family, a nested lookalike or unrelated ordered arrays', () => {
        const original = fixtureFor(4, 'subtraction'), permuted = reverse(original);
        expect(computeContentFingerprint({...original, kind: 'ordered-measurements'}))
            .not.toBe(computeContentFingerprint({...permuted, kind: 'ordered-measurements'}));
        expect(computeContentFingerprint({nested: original})).not.toBe(computeContentFingerprint({nested: permuted}));
        expect(computeContentFingerprint([1, 2])).not.toBe(computeContentFingerprint([2, 1]));
        expect(measurementLinePlotIdentityVersion('MeasurementDataProblem')).toBeUndefined();
        expect(measurementLinePlotIdentityVersion('MeasurementLinePlotFractionProblem')).toBe('beaker-observation-multiset-v1');
    });

    it('projects a copy without changing native shuffled draws or consuming entropy', () => {
        const generator = new MeasurementLinePlotProblemsGenerator();
        let unsorted = 0;
        for (let seed = 0; seed < 40; seed++) {
            setSeed(seed);
            const data = generator.generate({numberProfile: measurementLinePlotProfiles[seed % measurementLinePlotProfiles.length]!.profile}).data;
            const saved = structuredClone(data), state = getRandomState();
            const projected = measurementLinePlotIdentityData(data);
            if (JSON.stringify(projected.observationNumerators) !== JSON.stringify(data.observationNumerators)) unsorted++;
            expect(projected).not.toBe(data);
            expect(projected.observationNumerators).not.toBe(data.observationNumerators);
            computeContentFingerprint(data); computeTaskFingerprint(data, {});
            expect(data).toEqual(saved);
            expect(getRandomState()).toBe(state);
        }
        expect(unsorted).toBeGreaterThan(0);
    });

    it('retries a validation permutation already claimed by train before admitting a distinct plot', () => {
        const trainData = fixtureFor(8, 'subtraction');
        const freshData = {...trainData, observationNumerators: [8, 9, 11, 11, 12] as const};
        let next = () => trainData;
        const generator = {type: 'statistics', schema: {}, generate: () => ({data: next()})};
        const entry = {generatorId: 'beakers', generator, schema: {}, generalLabels: [Area.StatisticalVariable], labels: [Area.StatisticalVariable],
            problemType: 'MeasurementLinePlotFractionProblem', module: {id: 'beakers', relativePath: 'beakers', absolutePath: '', category: null},
            spec: {generatorId: 'beakers', generalLabels: [Area.StatisticalVariable]}} as GeneratorCatalogEntry;
        const view = {viewId: 'plot', generalLabels: [Ability.ProcedureExecution], supportedLabels: [Ability.ProcedureExecution], schema: {},
            problemType: 'MeasurementLinePlotFractionProblem', module: {id: 'plot', relativePath: 'plot', absolutePath: '', category: null},
            spec: {viewId: 'plot', generalLabels: [Ability.ProcedureExecution]}} as ViewCatalogEntry;
        let targetId = 0;
        while (!isValTuple(`target-${targetId}`, entry.generatorId, view.viewId, 0.25)) targetId++;
        const tuples = matchTargets([{id: `target-${targetId}`, labels: [Area.StatisticalVariable, Ability.ProcedureExecution]}], [entry], [view]).tuples;
        const trainTasks: SampleFingerprintIndex = new Map(), trainContents: SampleFingerprintIndex = new Map();
        const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
        try {
            const train = generateModuleSamples(entry, new Map([[view.viewId, view]]), tuples, 'train', trainTasks, trainContents);
            let calls = 0;
            next = () => ++calls === 1 ? reverse(trainData) : freshData;
            const validation = generateModuleSamples(entry, new Map([[view.viewId, view]]), tuples, 'val', new Map(), new Map(), trainTasks, trainContents);
            expect(validation).toHaveLength(2);
            expect(validation[0].attempt).toBe(2);
            expect(validation[0].problem.data).toEqual(freshData);
            for (const sample of validation) expect(train.map(row => row.contentFingerprint)).not.toContain(sample.contentFingerprint);
        } finally {warning.mockRestore();}
    });
});
