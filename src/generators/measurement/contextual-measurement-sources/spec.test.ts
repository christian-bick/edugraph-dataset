import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {ContextualMeasurementSourcesGeneratorSchema as schema, spec} from './spec.ts';

it.each([
    [Area.MeasuringLength, Scope.MeterScale, 'length'],
    [Area.MeasuringWeight, Scope.KilogramScale, 'mass']
] as const)('binds %s to its exact named scale regardless of the learner action', (area, scale, measure) => {
    for (const ability of [Ability.InformationExtraction, Ability.ProcedureApplicability, Ability.PlausibilityEvaluation]) {
        const target = [area, scale, ability];
        const [field] = normalizeSchemaChoices(schema, target, 'generator');
        expect(field?.alternatives).toHaveLength(1);
        const result = resolveSchemaChoices(schema, target, {measure: field!.alternatives[0]!.labels});
        expect(result.config).toEqual({measure});
        expect(result.resolvedLabels).toEqual(expect.arrayContaining([area, scale]));
        expect(result.resolvedLabels).not.toContain(ability);
    }
    expect(spec.generalLabels).toContain(Scope.ProvidedMeasurement);
});
