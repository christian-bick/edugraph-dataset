import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {ScientificMeasurementsGeneratorSchema as schema, spec} from './spec.ts';

it('declares its owned mathematics', () => {
    expect(normalizeSchemaChoices(schema, [Scope.NumbersWithNegatives], 'generator')[0]?.alternatives).toHaveLength(1);
    expect(spec.generalLabels).toEqual([Area.UnitScaleRelation, Area.UnitConversion, Scope.NumbersWithZero]);
});
