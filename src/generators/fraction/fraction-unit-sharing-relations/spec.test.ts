import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {unitSharingChoices} from '../fraction-unit-sharing-profiles.ts';
import {FractionUnitSharingRelationsGeneratorSchema as schema, spec} from './spec.ts';

describe('fraction-unit-sharing-relations schema contract', () => {
    it('round-trips every weighted label selection into its exact mathematical profile', () => {
        expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
        for (const {labels, value} of unitSharingChoices.sharing) {
            const resolved = resolveSchemaChoices(schema, [], {numberProfile: labels});
            expect(resolved.config.numberProfile).toEqual(value);
            expect(new Set(resolved.resolvedLabels)).toEqual(new Set(labels));
        }
    });

    it('retains the basic restriction for explicit unit-only requests and all witnesses for broad division', () => {
        const areaBundles = (request: string[]) => new Set(normalizeSchemaChoices(schema, request, 'generator')[0]!
            .alternatives.map(({labels}) => labels.find(label => label === Area.Equation || label === Area.Multiplication)));
        expect(areaBundles([Scope.FractionDividend, Scope.IntegerDivisor])).toEqual(new Set([undefined, Area.Equation, Area.Multiplication]));
        expect(areaBundles([Scope.UnitFractions])).toEqual(new Set([undefined]));
        expect(areaBundles([Scope.UnitFractions, Area.Equation])).toEqual(new Set([Area.Equation]));
        expect(areaBundles([Scope.UnitFractions, Area.Multiplication])).toEqual(new Set([Area.Multiplication]));
    });

    it('respects written-fraction and operand-group boundaries', () => {
        const probe = (labels: string[]) => planCompatibility({identity: {targetId: 'unit-boundary', generatorId: spec.generatorId, viewId: 'proof'},
            targetLabels: labels, generatorLabels: spec.generalLabels, viewLabels: [], generatorRules: spec.compatibility,
            fields: normalizeSchemaChoices(schema, labels, 'generator')});
        expect(probe([Scope.FractionNumbers]).supported).toBe(false);
        expect(probe([Scope.FractionNumbers, Scope.UnitFractions]).supported).toBe(true);
        expect(probe([Scope.FractionDividend, Scope.IntegerDivisor, Scope.UnitFractions]).supported).toBe(true);
        expect(probe([Scope.UnitFractions, Scope.QuarterFractions, Scope.CommonDenominator]).supported).toBe(false);
    });
});
