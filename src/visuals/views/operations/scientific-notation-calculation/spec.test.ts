import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../../lib/model-compatibility.ts';
import {ScientificNotationArithmeticGeneratorSchema, spec as generator} from '../../../../generators/arithmetic/scientific-notation-arithmetic/spec.ts';
import {ScientificNotationCalculationViewSchema, spec as view} from './spec.ts';

it('admits a decimal dividend only for the mixed division format', () => {
    for (const operation of [Area.Addition, Area.Subtraction, Area.Multiplication, Area.Division]) {
        for (const kind of [Scope.RationalNumbers, Scope.DecimalNumbers]) {
            const match = planModelCompatibility({id: 'calculation', labels: [operation, kind, Scope.ScientificExponentNotation]},
                {...generator, spec: generator, schema: ScientificNotationArithmeticGeneratorSchema},
                {...view, spec: view, schema: ScientificNotationCalculationViewSchema});
            expect(match.supported).toBe(true);
            if (!match.supported) continue;
            const plan = JSON.stringify(match.plan);
            expect(plan.includes(Scope.DecimalDividend)).toBe(operation === Area.Division && kind === Scope.DecimalNumbers);
            expect(plan).not.toContain(Scope.IntegerDivisor);
        }
    }
});
