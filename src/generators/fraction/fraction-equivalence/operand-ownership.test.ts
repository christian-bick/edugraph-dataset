import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {enumerateDependencyAuditSelections} from '../../../lib/label-dependency-audit.ts';
import {spec as equivalentFractionSource} from '../../../spec/ccss/grade-03.ts';
import {spec as comparisonSource} from '../../../spec/ccss/grade-04.ts';
import {spec as arithmeticSource} from '../../../spec/ccss/grade-05.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ViewSpec} from '../../../types/view-spec.ts';
import type {ConfigSchema} from '../../../types/schema.ts';
import {spec, FractionEquivalenceGeneratorSchema as schema} from './spec.ts';
import {spec as tenthsSpec, FractionTenthsEquivalenceGeneratorSchema as tenthsSchema} from '../fraction-tenths-equivalence/spec.ts';
import {spec as wholeSpec, FractionWholeEquivalenceGeneratorSchema as wholeSchema} from '../fraction-whole-equivalence/spec.ts';
import {spec as modelRecognition} from '../../../visuals/views/fractions/fractions-equivalence-model/spec.ts';
import {spec as lineRecognition} from '../../../visuals/views/numbers/numbers-fraction-line-classification/spec.ts';
import {spec as modelExplanation} from '../../../visuals/views/fractions/fractions-equivalence-explanation-model/spec.ts';
import {spec as lineExplanation} from '../../../visuals/views/numbers/numbers-fraction-line-explanation/spec.ts';
import {spec as unitScaling} from '../../../visuals/views/fractions/fractions-equivalence-unit-scaling/spec.ts';
import {spec as modelCompletion} from '../../../visuals/views/fractions/fractions-equivalence-completion-model/spec.ts';
import {spec as lineFormalization} from '../../../visuals/views/numbers/numbers-fraction-line-formalization/spec.ts';

const targets = [...equivalentFractionSource, ...comparisonSource, ...arithmeticSource];
function selections(targetId: string, view: ViewSpec, generatorSpec: GeneratorSpec = spec, generatorSchema: ConfigSchema = schema) {
    const target = targets.find(item => item.id === targetId);
    expect(target, `Production target ${targetId}`).toBeDefined();
    const result = planModelCompatibility(target!, {...generatorSpec, schema: generatorSchema, spec: generatorSpec},
        {...view, schema: {}, spec: view});
    expect(result.supported).toBe(true);
    if (!result.supported) throw new Error('Production route lost');
    return enumerateDependencyAuditSelections(result.plan).selections;
}

describe('fraction equivalence operand ownership follows the required calculation', () => {
    it.each([
        ['3.NF.A.3a-recognize-equivalent-fractions~1464bdaa', modelRecognition],
        ['3.NF.A.3a-recognize-equivalent-fractions~4886118b', lineRecognition]
    ] as const)('does not turn recognition into an operation: %s', (target, view) => {
        const choices = selections(target, view);
        expect(choices).toHaveLength(7);
        for (const {labels} of choices) {
            expect(labels.includes(Scope.SingleFrameOfReference)).toBe(view === lineRecognition);
            expect(labels).not.toContain(Scope.TwoOperands);
            expect(labels).not.toContain(Area.Multiplication);
            expect(labels).not.toContain(Area.ProportionalScaling);
        }
    });

    it.each([modelCompletion, lineFormalization, unitScaling])(
        'requires the binary profile for supported %s calculation tasks', view => {
            const result = planModelCompatibility({id: 'supported-scaling-profile', labels: [
                Area.FractionEquivalence, Scope.ProperFractions, Scope.NumbersSmaller10,
                ...(view === unitScaling ? [Area.ProportionalScaling] : [])
            ]}, {...spec, schema, spec}, {...view, schema: {}, spec: view});
            expect(result.supported).toBe(true);
            if (!result.supported) throw new Error('Supported calculation lost');
            for (const {labels} of enumerateDependencyAuditSelections(result.plan).selections)
                expect(labels).toEqual(expect.arrayContaining([Area.Multiplication, Scope.TwoOperands]));
        });

    it.each([
        ['3.NF.A.3b-generate-explain-equivalent-fractions~84678c5a', modelExplanation],
        ['3.NF.A.3b-generate-explain-equivalent-fractions~75018beb', lineExplanation],
        ['4.NF.A.1-equivalent-fraction-scaling~e29909fa', modelExplanation],
        ['4.NF.A.1-equivalent-fraction-scaling~09856648', lineExplanation],
        ['5.NF.B.5b-equivalence-unit-scaling~a66b973b', unitScaling]
    ] as const)('declares the binary calculation required by %s', (target, view) => {
        const choices = selections(target, view);
        expect(choices).toHaveLength(view === unitScaling ? 6 : 7);
        for (const {labels} of choices) {
            expect(labels).toEqual(expect.arrayContaining([Area.Multiplication, Scope.TwoOperands]));
            expect(labels.includes(Scope.SingleFrameOfReference)).toBe(view === lineExplanation);
        }
    });

    it.each([
        ['3.NF.A.3b-generate-explain-equivalent-fractions~84678c5a', modelExplanation],
        ['3.NF.A.3b-generate-explain-equivalent-fractions~75018beb', lineExplanation]
    ] as const)('keeps the existing tenths calculation for %s', (target, view) => {
        for (const {labels} of selections(target, view, tenthsSpec, tenthsSchema))
            expect(labels).toEqual(expect.arrayContaining([Area.Multiplication, Scope.TwoOperands]));
    });

    it.each(['3.NF.A.3c-whole-numbers-as-fractions~a3ecb7d2', '3.NF.A.3c-whole-numbers-as-fractions~0e5bee6e'])(
        'preserves the separate whole-number explanation for %s', target => {
            const choices = selections(target, lineExplanation, wholeSpec, wholeSchema);
            expect(choices).toHaveLength(12);
            for (const {labels} of choices) {
                expect(labels).not.toContain(Area.Multiplication);
                expect(labels).not.toContain(Scope.TwoOperands);
            }
            const formalization = selections(target, lineFormalization, wholeSpec, wholeSchema);
            expect(formalization).toHaveLength(12);
            for (const {labels} of formalization) {
                expect(labels).not.toContain(Area.Multiplication);
                expect(labels).not.toContain(Scope.TwoOperands);
            }
        });
});
