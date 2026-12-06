import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {sampleGenerationPlan} from '../../../lib/compatibility.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {spec as unitFractionSource} from '../../../spec/ccss/grade-03.ts';
import {spec as rationalNumberSource} from '../../../spec/ccss/grade-06.ts';
import {NumbersFractionLineViewSchema, spec as viewSpec} from '../../../visuals/views/numbers/numbers-fraction-line/spec.ts';
import {FractionNumberLineGeneratorSchema as schema, spec} from './spec.ts';

it('retains the three Grade 3 endpoint routes and equal probability of each feasible count band', () => {
    const targets = unitFractionSource.filter(target => target.id.startsWith('3.NF.A.2a-unit-fractions-number-line~')
        || target.id.startsWith('3.NF.A.2b-iterated-fractions-number-line~'));
    expect(targets).toHaveLength(3);
    for (const target of targets) {
        const result = planModelCompatibility(target, {...spec, spec, schema},
            {...viewSpec, spec: viewSpec, schema: NumbersFractionLineViewSchema});
        if (!result.supported) throw new Error(result.reason);
        const choices = result.plan.domains.find(domain => domain.field === 'numberProfile')!.alternatives;
        const kind = target.labels.includes(Scope.UnitFractions) ? 'unit'
            : target.labels.includes(Scope.NonUnitFractions) ? 'nonunit' : 'improper';
        const bandMasses = new Map<number, number>();
        const total = choices.reduce((sum, choice) => sum + choice.weight!, 0);
        let preceding = 0;
        for (const choice of choices) {
            const midpoint = (preceding + choice.weight! / 2) / total;
            const selected = sampleGenerationPlan(result.plan, () => midpoint);
            expect(selected.choices[0]!.alternativeId).toBe(choice.id);
            const {numberProfile} = resolveSchemaChoices(schema, target.labels, {numberProfile: choice.labels}).config;
            expect(numberProfile!.kind).toBe(kind);
            const upper = numberProfile!.range.max;
            bandMasses.set(upper, (bandMasses.get(upper) ?? 0) + choice.weight! / total);
            preceding += choice.weight!;
        }
        const expectedBands = kind === 'improper' ? [5, 10, 20] : [5, 10];
        expect([...bandMasses.keys()].sort((a, b) => a - b)).toEqual(expectedBands);
        for (const mass of bandMasses.values()) expect(mass).toBeCloseTo(1 / expectedBands.length, 14);
    }
});

it('retains all seven equally likely kind/range cells for the Grade 6 rational-positioning target', () => {
    const target = rationalNumberSource.find(target => target.id.startsWith('6.NS.C.6c-rational-numberline-positioning~')
        && target.labels.includes(Scope.FractionNumbers) && target.labels.includes(Scope.NumbersWithoutNegatives))!;
    const result = planModelCompatibility(target, {...spec, spec, schema},
        {...viewSpec, spec: viewSpec, schema: NumbersFractionLineViewSchema});
    if (!result.supported) throw new Error(result.reason);
    const cells = new Map<string, number>();
    for (const choice of result.plan.domains[0]!.alternatives) {
        const {numberProfile} = resolveSchemaChoices(schema, target.labels, {numberProfile: choice.labels}).config;
        const cell = `${numberProfile!.kind}:${numberProfile!.range.max}`;
        cells.set(cell, (cells.get(cell) ?? 0) + choice.weight!);
    }
    expect([...cells.keys()].sort()).toEqual(['improper:10', 'improper:20', 'improper:5', 'nonunit:10', 'nonunit:5', 'unit:10', 'unit:5']);
    const total = [...cells.values()].reduce((sum, weight) => sum + weight, 0);
    for (const mass of cells.values()) expect(mass / total).toBeCloseTo(1 / 7, 14);
});
