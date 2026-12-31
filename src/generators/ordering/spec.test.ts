import {beforeEach, describe, expect, it} from 'vitest';
import {OrderingGenerator} from './generator.ts';
import {setSeed} from '../../lib/random.ts';
import {Ability, Area, Scope} from 'edugraph-ts';
import {planModelCompatibility} from '../../lib/model-compatibility.ts';
import {generateWithLabels} from '../../lib/utils.ts';
import {NumbersOrderViewSchema, spec as viewSpec} from '../../visuals/views/numbers/numbers-order/spec.ts';
import {spec} from './spec.ts';

describe('OrderingGenerator Spec Integration', () => {
    let generator: OrderingGenerator;

    beforeEach(() => {
        generator = new OrderingGenerator();
        setSeed(42);
    });

    it('should generate ordering problems with zero and negatives when requested', () => {
        for (let i = 0; i < 20; i++) {
            const stub = generateWithLabels(generator, [
                Area.NumericOrder,
                Scope.NumbersWithZero,
                Scope.NumbersWithNegatives,
                Scope.NumbersSmaller100
            ]);
            expect(stub).not.toBeNull();
            expect(stub!.data.numbers.length).toBe(5);
            expect(stub!.data.numbers).toContain(0);
            
            expect(stub!.data.numbers.some((n: number) => n < 0)).toBe(true);
            expect(stub!.data.numbers.every((n: number) => Math.abs(n) <= 100)).toBe(true);
            expect(stub!.labels).toEqual(expect.arrayContaining([
                Scope.NumbersWithZero,
                Scope.NumbersWithNegatives
            ]));
        }
    });

    it('should generate ordering problems without zero and without negatives when requested', () => {
        for (let i = 0; i < 20; i++) {
            const stub = generateWithLabels(generator, [
                Area.NumericOrder,
                Scope.NumbersWithoutZero,
                Scope.NumbersWithoutNegatives,
                Scope.NumbersSmaller100
            ]);
            expect(stub).not.toBeNull();
            expect(stub!.data.numbers.length).toBe(5);
            expect(stub!.data.numbers).not.toContain(0);
            stub!.data.numbers.forEach((n: number) => {
                expect(n).toBeGreaterThan(0);
                expect(n).toBeLessThanOrEqual(100);
            });
            expect(stub!.labels).toEqual(expect.arrayContaining([
                Scope.NumbersWithoutZero,
                Scope.NumbersWithoutNegatives
            ]));
        }
    });

    it('resolves the whole-number range and default zero absence before drawing', () => {
        const stub = generateWithLabels(generator, [
            Area.NumericOrder, Scope.NumbersWithoutNegatives, Scope.NumbersSmaller1000000
        ]);
        expect(stub!.data.numbers.at(-1)).toBeGreaterThan(100_000);
        expect(stub!.labels).toEqual(expect.arrayContaining([
            Scope.NumbersSmaller1000000, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero
        ]));
    });

    it.each([
        [[Scope.NumbersSmaller100, Scope.NumbersWithoutZero], true],
        [[Scope.NumbersSmaller1000000, Scope.NumbersWithoutZero, Scope.NumbersLarger10], true],
        [[Scope.NumbersSmaller1000000, Scope.NumbersWithZero], true],
        [[Scope.NumbersSmaller1000000, Scope.NumbersWithZero, Scope.NumbersLarger10], false]
    ] as const)('checks compatible range and zero choices for %j', (constraints, supported) => {
        const target = {id: 'ordering-range', labels: [
            Area.NumericOrder, Scope.NumbersWithoutNegatives, Scope.AscendingOrder,
            Ability.ProcedureExecution, ...constraints
        ]};
        const match = planModelCompatibility(target,
            {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec},
            {viewId: viewSpec.viewId, generalLabels: viewSpec.generalLabels, schema: NumbersOrderViewSchema, spec: viewSpec});

        expect(match.supported).toBe(supported);
    });
});
