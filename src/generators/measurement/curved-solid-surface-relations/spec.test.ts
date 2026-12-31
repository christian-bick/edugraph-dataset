import {Ability, Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {CurvedSolidSurfaceRelationsGeneratorSchema as schema, spec} from './spec.ts';

it('selects a right circular cylinder and its base circumference as one mathematical capability', () => {
    const labels = [Area.RightCircularCylinder, Area.SurfaceAreaCalculation, Area.CircumferenceCalculation, Area.Pi,
        Ability.ProcedureExecution];
    const [field] = normalizeSchemaChoices(schema, labels, 'generator');
    expect(field?.alternatives).toHaveLength(1);
    const {config, resolvedLabels} = resolveSchemaChoices(schema, labels, {solid: field!.alternatives[0]!.labels});
    expect(config.solid).toBe('cylinder');
    expect(resolvedLabels).toEqual(expect.arrayContaining([Area.RightCircularCylinder, Area.CircumferenceCalculation]));
    expect(spec.generalLabels).toEqual([Area.SurfaceAreaCalculation, Area.Pi]);
});
