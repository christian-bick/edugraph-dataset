import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {capabilitySatisfies} from '../../../lib/ontology.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {FractionNumberLineGeneratorSchema as schema, spec} from './spec.ts';

describe('FractionNumberLineGenerator schema', () => {
    it('keeps invariant mathematical ownership and resolves the constructed step and endpoint together', () => {
        expect(spec.generatorId).toBe('fraction-number-line');
        expect(spec.generalLabels).toEqual([Area.NumerationWithFractions, Scope.NumbersWithoutNegatives]);
        const cases = [
            ['unit', Scope.NumbersSmaller10, 10, [Scope.UnitFractions, Scope.SixthFractions]],
            ['nonunit', Scope.NumbersSmaller10, 10, [Scope.UnitFractions, Scope.NonUnitFractions, Scope.SixthFractions]],
            ['improper', Scope.NumbersSmaller20, 20, [Scope.UnitFractions, Scope.ImproperFractions, Scope.SixthFractions]]
        ] as const;
        for (const [kind, band, upper, numberLabels] of cases) {
            const labels = [band, ...numberLabels];
            const direct = extractConfig(schema, labels);
            expect(direct.config.numberProfile).toEqual({kind, range: createCanonicalNumericRange(upper), denominator: 6});
            expect(direct.resolvedLabels.sort()).toEqual(labels.sort());
            expect(resolveSchemaChoices(schema, labels, {numberProfile: labels})).toEqual(direct);
        }
    });

    it('keeps the original endpoint requirement when a unit or proper fraction is requested', () => {
        const choices = (labels: string[]) => normalizeSchemaChoices(schema, labels, 'generator')[0]!.alternatives;
        const unit = choices([Scope.UnitFractions]);
        expect(unit).toHaveLength(5);
        expect(unit.every(({labels}) => !labels.includes(Scope.NonUnitFractions) && !labels.includes(Scope.ImproperFractions))).toBe(true);
        expect(choices([Scope.ProperFractions])).toHaveLength(9);
        expect(choices([Scope.ProperFractions]).every(({labels}) => !labels.includes(Scope.ImproperFractions))).toBe(true);
        expect(choices([Scope.ImproperFractions])).toHaveLength(8);
        expect(choices([Scope.UnitFractions, Scope.NumbersSmaller20])).toEqual([]);
        expect(choices([Scope.NonUnitFractions, Scope.NumbersSmaller20])).toEqual([]);
    });

    it('admits a named written denominator while rejecting a request for a relationship between operands', () => {
        const named = [Scope.SixthFractions, Scope.ImproperFractions, Scope.NumbersSmaller20];
        expect(extractConfig(schema, named).config.numberProfile?.denominator).toBe(6);
        for (const relation of [Scope.CommonDenominator, Scope.RelatedFractions]) {
            expect(capabilitySatisfies(Scope.SixthFractions, relation)).toBe(true);
            for (const labels of [[relation], [...named, relation]]) {
                expect(normalizeSchemaChoices(schema, labels, 'generator')[0]!.alternatives).toEqual([]);
                expect(() => extractConfig(schema, labels)).toThrow();
            }
        }
    });
});
