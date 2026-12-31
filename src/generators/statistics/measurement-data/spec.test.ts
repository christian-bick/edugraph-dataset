import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {enumerateDependencyAuditSelections} from '../../../lib/label-dependency-audit.ts';
import type {GenerationPlan} from '../../../types/compatibility.ts';
import type {DependencyAuditSelection} from '../../../lib/label-dependency-audit.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {MeasurementLinePlotViewSchema, spec as viewSpec} from '../../../visuals/views/data/measurement-line-plot/spec.ts';
import {MeasurementDataGeneratorSchema, spec} from './spec.ts';

const bindings = (plan: GenerationPlan, selection: DependencyAuditSelection) => Object.fromEntries(
    selection.choices.filter(choice => choice.owner === 'generator').map(choice => [choice.field,
        plan.domains.find(domain => domain.owner === choice.owner && domain.field === choice.field)!.alternatives
            .find(alternative => alternative.id === choice.alternativeId)!.labels]));

const plan = (labels: string[]) => planModelCompatibility({id: 'measurement-profile', labels},
    {...spec, schema: MeasurementDataGeneratorSchema, spec}, {...viewSpec, schema: MeasurementLinePlotViewSchema, spec: viewSpec});
const kinds = [[Scope.IntegerNumbers, 'integer'], [Scope.FractionNumbers, 'fraction'],
    [Scope.HalfFractions, 'half'], [Scope.QuarterFractions, 'quarter'], [Scope.EighthFractions, 'eighth']] as const;

describe('measurement data profile schema', () => {
    it('defaults to inches for fractions and centimeters otherwise, respecting explicit units', () => {
        const resolveScale = MeasurementDataGeneratorSchema.unitScale[1];
        expect(resolveScale([Scope.FractionNumbers])).toBe('in');
        expect(resolveScale([Scope.IntegerNumbers])).toBe('cm');
        expect(resolveScale([Scope.FractionNumbers, Scope.CentimeterScale])).toBe('cm');
        expect(resolveScale([Scope.IntegerNumbers, Scope.InchScale])).toBe('in');
    });

    it.each(kinds)('preserves original coarse admission and every precise profile for %s', (label, kind) => {
        for (const useSingleFrame of kind === 'integer' ? [false] : [false, true]) {
            const labels = [label, Scope.InchScale, ...(useSingleFrame ? [Scope.SingleFrameOfReference] : [])];
            const direct = extractConfig(MeasurementDataGeneratorSchema, labels);
            expect(direct.config.numberProfile?.kind).toBe(kind);
            const result = plan(labels); expect(result.supported).toBe(true);
            if (!result.supported) throw new Error(result.reason);
            const selections = enumerateDependencyAuditSelections(result.plan);
            expect(selections.status).toBe('complete');
            const profiles = new Set<string>();
            for (const selection of selections.selections) {
                const resolved = resolveSchemaChoices(MeasurementDataGeneratorSchema, labels, bindings(result.plan, selection));
                expect(resolved.config.numberProfile?.kind).toBe(kind);
                expect(resolved.config.useSingleFrame).toBe(useSingleFrame);
                expect(resolved.config.unitScale).toBe('in');
                profiles.add(resolved.config.numberProfile!.id);
                if (kind === 'fraction') expect(resolved.config.numberProfile?.subdivisions).toBe(useSingleFrame ? 8 : 4);
            }
            expect(profiles.size).toBe(kind === 'quarter' || kind === 'fraction' && !useSingleFrame ? 2 : 1);
        }
    });
    it('does not confuse whole observations in a mixed dataset with a whole-unit plot', () => {
        for (const labels of [[Scope.StepsOf1], [Scope.StepsOf1, Scope.IntegerNumbers]]) {
            const result = plan(labels); expect(result.supported).toBe(true);
            if (!result.supported) throw new Error(result.reason);
            for (const selection of enumerateDependencyAuditSelections(result.plan).selections) {
                expect(resolveSchemaChoices(MeasurementDataGeneratorSchema, labels, bindings(result.plan, selection)).config.numberProfile?.kind).toBe('integer');
            }
        }
        for (const labels of [[Scope.StepsOf1, Scope.FractionNumbers], [Scope.SingleFrameOfReference, Scope.IntegerNumbers],
            [Scope.SingleFrameOfReference, Scope.StepsOf1], [Scope.HalfFractions, Scope.QuarterFractions]]) {
            expect(plan(labels).supported).toBe(false);
        }
    });
    it('retains both original default kinds with conditional quarter masses', () => {
        const result = plan([Area.FrequencyDistribution]); expect(result.supported).toBe(true);
        if (!result.supported) throw new Error(result.reason);
        const entries = enumerateDependencyAuditSelections(result.plan).selections.map(selection =>
            resolveSchemaChoices(MeasurementDataGeneratorSchema, [Area.FrequencyDistribution], bindings(result.plan, selection)).config.numberProfile!);
        expect(new Set(entries.map(entry => entry.kind))).toEqual(new Set(['integer', 'fraction']));
        expect(new Set(entries.filter(entry => entry.kind === 'fraction').map(entry => entry.hasWholeMeasurements))).toEqual(new Set([true, false]));
    });
});
