import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {enumerateDependencyAuditSelections} from '../../../lib/label-dependency-audit.ts';
import type {GenerationPlan} from '../../../types/compatibility.ts';
import type {DependencyAuditSelection} from '../../../lib/label-dependency-audit.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {MeasurementLinePlotProblemsGeneratorSchema, spec} from './spec.ts';
import {measurementLinePlotProfiles} from './profiles.ts';

const bindings = (plan: GenerationPlan, selection: DependencyAuditSelection) => Object.fromEntries(
    selection.choices.filter(choice => choice.owner === 'generator').map(choice => [choice.field,
        plan.domains.find(domain => domain.owner === choice.owner && domain.field === choice.field)!.alternatives
            .find(alternative => alternative.id === choice.alternativeId)!.labels]));

const denominatorCases = [[Scope.HalfFractions, 2], [Scope.QuarterFractions, 4], [Scope.EighthFractions, 8]] as const;
const operationCases = [[Area.Addition, 'addition'], [Area.Subtraction, 'subtraction'],
    [Area.Multiplication, 'multiplication'], [Area.Division, 'division']] as const;
const plan = (labels: string[]) => planModelCompatibility({id: 'measurement-arithmetic-profile', labels},
    {...spec, schema: MeasurementLinePlotProblemsGeneratorSchema, spec}, {viewId: 'fixture', generalLabels: [], schema: {}, spec: {viewId: 'fixture', generalLabels: []}});

describe('measurement line-plot complete numeric schema', () => {
    it.each(denominatorCases.flatMap(([label, denominator]) => operationCases.map(([area, operation]) =>
        ({label, denominator, area, operation}))))('retains every exact profile for $denominator / $operation', ({label, denominator, area, operation}) => {
        const labels = [label, area], result = plan(labels);
        expect(extractConfig(MeasurementLinePlotProblemsGeneratorSchema, labels).config.numberProfile).toMatchObject({denominator, operation});
        expect(result.supported).toBe(true); if (!result.supported) throw new Error(result.reason);
        const selections = enumerateDependencyAuditSelections(result.plan);
        expect(selections.status).toBe('complete');
        const selected = selections.selections.map(selection =>
            resolveSchemaChoices(MeasurementLinePlotProblemsGeneratorSchema, labels, bindings(result.plan, selection)).config.numberProfile!);
        expect(selected.every(profile => profile.denominator === denominator && profile.operation === operation)).toBe(true);
        expect(new Set(selected.map(profile => profile.id))).toEqual(new Set(measurementLinePlotProfiles
            .filter(entry => entry.profile.denominator === denominator && entry.profile.operation === operation).map(entry => entry.profile.id)));
    });
    it('rejects original contradictory denominator or operation requests', () => {
        for (const labels of [[Scope.HalfFractions, Scope.QuarterFractions, Area.Addition],
            [Scope.QuarterFractions, Scope.EighthFractions, Area.Division],
            [Scope.HalfFractions, Area.Addition, Area.Subtraction]]) expect(plan(labels).supported).toBe(false);
    });
});
