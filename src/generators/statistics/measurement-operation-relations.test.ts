import {Area, Scope} from 'edugraph-ts/generated';
import {describe, expect, it} from 'vitest';
import {getRandomState, setSeed} from '../../lib/random.ts';
import {extractConfig} from '../../lib/utils.ts';
import {selectExactLabelMap} from '../../lib/resolvers.ts';
import {resolvePlannedConfigurations} from '../../lib/planned-generation.ts';
import {planModelCompatibility} from '../../lib/model-compatibility.ts';
import {enumerateDependencyAuditSelections} from '../../lib/label-dependency-audit.ts';
import {resolveSchemaChoices} from '../../lib/schema-choices.ts';
import {measurementQuantity} from './measurement-number-claims.ts';
import {measurementOperandRelations, measurementLinePlotOperationRelations, measurementOperationRelationScopes} from './measurement-operation-relations.ts';
import {measurementLinePlotProfiles} from './measurement-line-plot-problems/profiles.ts';
import {MeasurementLinePlotProblemsGeneratorSchema as lineSchema, spec as lineSpec} from './measurement-line-plot-problems/spec.ts';
import {MeasurementExtremaGeneratorSchema as extremaSchema, spec as extremaSpec} from './measurement-extrema/spec.ts';
import {MeasurementDataGeneratorSchema as dataSchema, spec as dataSpec} from './measurement-data/spec.ts';

const view = {viewId: 'relation-fixture', generalLabels: [], schema: {}, spec: {viewId: 'relation-fixture', generalLabels: []}};
const linePlan = (labels: string[]) => planModelCompatibility({id: 'principal-relation', labels},
    {...lineSpec, schema: lineSchema, spec: lineSpec}, view);

describe('measurement principal operand relation admission', () => {
    it('uses the written fractional operands, excluding whole operands and incidental fractional observations', () => {
        expect(measurementOperandRelations([measurementQuantity(3, 2), measurementQuantity(7, 4)]))
            .toEqual([Scope.UnlikeDenominators]);
        expect(measurementOperandRelations([measurementQuantity(5, 4), measurementQuantity(3, 2)]))
            .toEqual([Scope.UnlikeDenominators, Scope.CommonNumerator]);
        expect(measurementOperandRelations([measurementQuantity(5, 4), measurementQuantity(7, 4)]))
            .toEqual([Scope.CommonDenominator]);
        expect(measurementOperandRelations([measurementQuantity(9, 8), {form: 'integer', value: 3}])).toEqual([]);
    });

    it('proves every native extrema dataset calculates mixed plus/minus whole, never a two-fraction relation', () => {
        for (const start of [8, 16]) for (let interior = 5; interior <= 14; interior++) {
            // Every shuffle preserves these extrema; cover the full admitted start/interior support.
            const numerators = [1, 2, 4, 4, interior, 16].map(offset => start + offset);
            const shortest = measurementQuantity(Math.min(...numerators), 8);
            const longest = measurementQuantity(Math.max(...numerators), 8);
            expect(shortest.form).toBe('mixed'); expect(longest.form).toBe('integer');
            expect(measurementOperandRelations([shortest, longest])).toEqual([]);
            expect(measurementOperandRelations([longest, shortest])).toEqual([]);
        }
    });

    it('proves no native line-plot principal operation has common denominators and each profile has uniform relation facts', () => {
        for (const entry of measurementLinePlotProfiles) {
            const facts = entry.candidates.map(candidate => measurementLinePlotOperationRelations(candidate.data));
            expect(facts.every(labels => !labels.includes(Scope.CommonDenominator))).toBe(true);
            expect(new Set(facts.map(labels => JSON.stringify(labels))).size).toBe(1);
            if (entry.profile.operation === 'multiplication' || entry.profile.operation === 'division')
                expect(facts.every(labels => labels.length === 0)).toBe(true);
        }
    });

    it.each([Area.Addition, Area.Subtraction, Area.Multiplication, Area.Division])(
        'rejects unsupported common-denominator %s before configuration consumes entropy', operation => {
            const labels = [operation, Scope.CommonDenominator];
            expect(linePlan(labels).supported).toBe(false);
            setSeed(901); const state = getRandomState();
            expect(() => extractConfig(lineSchema, labels)).toThrow();
            expect(getRandomState()).toBe(state);
        });

    it.each([Scope.CommonNumerator, Scope.UnlikeDenominators])(
        'admits only complete native profiles proving explicit %s in direct and planned selection', relation => {
            for (const operation of [Area.Addition, Area.Subtraction]) {
                const labels = [operation, relation], planned = linePlan(labels);
                expect(planned.supported).toBe(true); if (!planned.supported) throw new Error(planned.reason);
                const selections = enumerateDependencyAuditSelections(planned.plan);
                expect(selections.status).toBe('complete');
                const allowed = new Set<string>();
                for (const selection of selections.selections) {
                    const bindings = Object.fromEntries(selection.choices.filter(c => c.owner === 'generator').map(c => [c.field,
                        planned.plan.domains.find(d => d.owner === c.owner && d.field === c.field)!.alternatives.find(a => a.id === c.alternativeId)!.labels]));
                    const config = resolveSchemaChoices(lineSchema, labels, bindings).config.numberProfile!;
                    allowed.add(config.id);
                    const entry = measurementLinePlotProfiles.find(p => p.profile.id === config.id)!;
                    expect(entry.candidates.every(c => measurementLinePlotOperationRelations(c.data).includes(relation))).toBe(true);
                }
                for (let seed = 0; seed < 30; seed++) {setSeed(seed);expect(allowed.has(extractConfig(lineSchema, labels).config.numberProfile!.id)).toBe(true);}
            }
            for (const operation of [Area.Multiplication, Area.Division]) expect(linePlan([operation, relation]).supported).toBe(false);
        });

    it('retains the original extrema unit law and entropy count for valid direct/planned requests', () => {
        // Exact pre-repair schema: declaration-order direct fallback, normalized planned choices.
        const previousSchema = {
            unitScale: [[Scope.InchScale, Scope.CentimeterScale], selectExactLabelMap([
                [Scope.InchScale, 'in'], [Scope.CentimeterScale, 'cm']
            ] as const)],
            operation: extremaSchema.operation
        } as const;
        expect(extremaSchema.unitScale[1].labelChoices).toMatchObject({weights: [1, 1]});
        let changedDirectUnits = 0;
        for (const labels of [[], [Area.Addition], [Area.Subtraction], [Area.Addition, Scope.InchScale]]) {
            const previous = planModelCompatibility({id: 'entropy-proof', labels}, {...extremaSpec, schema: previousSchema, spec: extremaSpec}, view);
            const current = planModelCompatibility({id: 'entropy-proof', labels}, {...extremaSpec, schema: extremaSchema, spec: extremaSpec}, view);
            expect(previous.supported && current.supported).toBe(true);
            if (!previous.supported || !current.supported) throw new Error('Valid extrema request rejected');
            for (let seed = 0; seed < 30; seed++) {
                setSeed(seed); const oldDirect = extractConfig(previousSchema, labels), oldState = getRandomState();
                setSeed(seed); const newDirect = extractConfig(extremaSchema, labels);
                expect(getRandomState()).toBe(oldState);
                expect(newDirect.config.operation).toBe(oldDirect.config.operation);
                expect(['cm', 'in']).toContain(newDirect.config.unitScale);
                if (labels.includes(Scope.InchScale)) expect(newDirect).toEqual(oldDirect);
                else if (newDirect.config.unitScale !== oldDirect.config.unitScale) changedDirectUnits++;
                const input = {viewSchema: {}, generatorSpec: extremaSpec, viewSpec: view.spec,
                    sampleKey: 'entropy-proof#measurement-extrema#relation-fixture#train#question#inst:0', attempt: 1, seed};
                const oldPlanned = resolvePlannedConfigurations({...input, generatorSchema: previousSchema, plan: previous.plan});
                const newPlanned = resolvePlannedConfigurations({...input, generatorSchema: extremaSchema, plan: current.plan});
                expect(newPlanned.generatorConfig).toEqual(oldPlanned.generatorConfig);
                expect(newPlanned.generatorLabels).toEqual(oldPlanned.generatorLabels);
                expect(newPlanned.generatorRandomState).toBe(oldPlanned.generatorRandomState);
                expect(newPlanned.replay.selection.choices).toEqual(oldPlanned.replay.selection.choices);
                expect(newPlanned.view.config).toEqual(oldPlanned.view.config);
                expect(newPlanned.view.randomState).toBe(oldPlanned.view.randomState);
            }
        }
        // Equal-weight direct selection normalizes unit ordering; fresh draws are explicitly allowed.
        expect(changedDirectUnits).toBeGreaterThan(0);
    });

    it.each(measurementOperationRelationScopes)('rejects explicit %s for extrema and observation-only tasks', relation => {
        const extremaLabels = [Area.Addition, relation], dataLabels = [Area.StatisticalVariable, relation];
        expect(planModelCompatibility({id: 'extrema-relation', labels: extremaLabels}, {...extremaSpec, schema: extremaSchema, spec: extremaSpec}, view).supported).toBe(false);
        expect(planModelCompatibility({id: 'data-relation', labels: dataLabels}, {...dataSpec, schema: dataSchema, spec: dataSpec}, view).supported).toBe(false);
        for (const [schema, labels] of [[extremaSchema, extremaLabels], [dataSchema, dataLabels]] as const) {
            setSeed(811); const state = getRandomState();
            expect(() => extractConfig(schema, labels)).toThrow(); expect(getRandomState()).toBe(state);
        }
    });

    it.each([Scope.HalfFractions, Scope.QuarterFractions, Scope.EighthFractions])(
        'preserves fixed denominator requests without treating %s as an explicit relation request', denominator => {
            expect(linePlan([Area.Addition, denominator]).supported).toBe(true);
            expect(planModelCompatibility({id: 'extrema-denominator', labels: [Area.Addition, denominator]}, {...extremaSpec, schema: extremaSchema, spec: extremaSpec}, view).supported).toBe(true);
            expect(planModelCompatibility({id: 'data-denominator', labels: [Area.StatisticalVariable, denominator]}, {...dataSpec, schema: dataSchema, spec: dataSpec}, view).supported).toBe(true);
        });
});
