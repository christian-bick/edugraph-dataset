import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {RealNumberCharacterizationsGeneratorSchema as schema} from './spec.ts';

it('selects one mathematical witness per authored label combination', () => {
    const cases = [
        [[Area.RationalNumberCharacterization, Scope.IrrationalNumbers], 'nonperiodic'],
        [[Area.Root, Area.RationalNumberCharacterization, Scope.IrrationalNumbers], 'root'],
        [[Area.DecimalNotation, Scope.RealNumbers], 'intervals'],
        [[Area.NestedIntervalCompleteness], 'nested-completeness']
    ] as const;
    for (const [labels, expected] of cases) {
        const [domain] = normalizeSchemaChoices(schema, labels, 'generator');
        expect(domain?.alternatives).toHaveLength(1);
        if (expected === 'intervals') expect(domain!.alternatives[0]!.labels).toContain(Scope.NumbersSmaller10);
        expect(resolveSchemaChoices(schema, labels, {domain: domain!.alternatives[0]!.labels}).config.domain).toBe(expected);
    }
});
