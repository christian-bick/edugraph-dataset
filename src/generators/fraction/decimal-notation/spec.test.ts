import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {enumerateDependencyAuditSelections} from '../../../lib/label-dependency-audit.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {createGenerationSelectionReceipt} from '../../../lib/compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {labelSetHash} from '../../../lib/utils.ts';
import {DecimalNotationGenerator} from './generator.ts';
import {DecimalNotationGeneratorSchema as schema, spec} from './spec.ts';
import {spec as decimalToFraction} from '../../../visuals/views/numbers/numbers-decimal-to-fraction/spec.ts';
import {spec as fractionToDecimal} from '../../../visuals/views/numbers/numbers-fraction-to-decimal/spec.ts';
import {spec as line} from '../../../visuals/views/numbers/numbers-decimal-line/spec.ts';
import {spec as measurement} from '../../../visuals/views/numbers/numbers-decimal-measurement/spec.ts';
import type {DecimalNotationProblem} from '../../../types/problems.ts';


const targets = [
    ['fraction to decimal', [
        Area.DecimalNotation,
        Area.DecimalEquivalence,
        Area.FractionNotation,
        Scope.DecimalNumbers,
        Scope.FractionNumbers,
        Scope.EqualShares,
        Scope.Equal,
        Scope.SingleFrameOfReference,
        Scope.VisualNumbers,
        Ability.Formalization
    ], '2ad815fe'],
    ['decimal to fraction', [
        Area.DecimalNotation,
        Area.DecimalEquivalence,
        Area.FractionNotation,
        Scope.DecimalNumbers,
        Scope.FractionNumbers,
        Scope.EqualShares,
        Scope.Equal,
        Scope.SingleFrameOfReference,
        Scope.VisualNumbers,
        Ability.Interpretation
    ], '9e9450df'],
    ['decimal number line', [
        Area.NumerationWithDecimals,
        Area.DecimalNotation,
        Scope.DecimalNumbers,
        Scope.Numberline,
        Scope.SingleFrameOfReference,
        Ability.VisualArticulation
    ], 'c0474cb0'],
    ['decimal measurement', [
        Area.DecimalNotation,
        Area.DecimalEquivalence,
        Area.FractionNotation,
        Scope.DecimalNumbers,
        Scope.FractionNumbers,
        Scope.MeterScale,
        Scope.EqualShares,
        Scope.Equal,
        Scope.SingleFrameOfReference,
        Ability.Formalization
    ], '663b6dcf']
] as const;

describe('DecimalNotationGenerator spec integration', () => {
    const generator = new DecimalNotationGenerator();

    const views = {'fraction to decimal': fractionToDecimal, 'decimal to fraction': decimalToFraction,
        'decimal number line': line, 'decimal measurement': measurement};

    it.each(targets)('replays all mathematical profiles of the original %s target', (name, labels, expectedHash) => {
        expect(labelSetHash([...labels])).toBe(expectedHash);
        const view = views[name];
        const target = {id: 'decimal-notation~' + expectedHash, labels: [...labels]};
        const planned = planModelCompatibility(target, {...spec, schema, spec}, {...view, schema: {}, spec: view});
        expect(planned.supported).toBe(true);
        if (!planned.supported) throw new Error(planned.reason);
        const enumeration = enumerateDependencyAuditSelections(planned.plan);
        expect(enumeration.status).toBe('complete');
        expect(enumeration.selections).toHaveLength(view === line ? 2 : 4);
        for (const selection of enumeration.selections) {
            const sampleKey = [target.id, spec.generatorId, view.viewId, 'train', 'question', 'inst:0'].join('#');
            const input = {generator, generatorSpec: spec, viewSchema: {}, viewSpec: view, plan: planned.plan,
                sampleKey, seed: 163, attempt: 1, replay: {version: 1 as const, seed: 163, attempt: 1,
                    sampleKey, selection: createGenerationSelectionReceipt(planned.plan, selection.choices)}};
            const draw = generatePlannedDraw(input);
            expect(generatePlannedDraw(input)).toEqual(draw);
            const {value} = draw.stub!.data as DecimalNotationProblem;
            expect(draw.labels).toContain(value.denominator === 10 ? Scope.TenthDecimals : Scope.HundredthDecimals);
            expect(draw.labels.includes(Scope.UnitFractions)).toBe(view !== line && value.numerator === 1);
            expect(draw.labels.includes(Scope.NonUnitFractions)).toBe(view !== line && value.numerator > 1);
            expect(draw.labels.includes(Scope.TenthFractions)).toBe(view !== line && value.denominator === 10);
        }
    });
    it('does not turn a single converted fraction into an operand relation', () => {
        const match = (labels: string[]) => planModelCompatibility({id: 'decimal-scope', labels}, {...spec, schema, spec},
            {...decimalToFraction, schema: {}, spec: decimalToFraction}).supported;
        expect(match([Scope.CommonDenominator])).toBe(false);
        expect(match([Scope.RelatedFractions])).toBe(false);
        expect(match([Scope.TenthFractions])).toBe(true);
    });
});
