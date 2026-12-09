import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {satisfiesContextCondition} from '../../../types/contextual-constraint-problems.ts';
import generator from './generator.ts';

const profiles = ['equation', 'inequality', 'system-equations', 'system-inequalities', 'mixed',
    'implicit-two', 'implicit-three'] as const;

describe('contextual constraints', () => {
    it.each(profiles)('constructs checkable %s options with the stated simultaneous constraints', constraint => {
        const relationShapes = new Set<string>();
        for (let seed = 1; seed <= 40; seed++) {
            setSeed(seed * 7129);
            const {data} = generator.generate({constraint});
            const dimension = constraint === 'implicit-two' ? 2 : 3;
            expect(data.quantities).toHaveLength(dimension);
            relationShapes.add(data.conditions.map(condition => condition.relation).join(','));
            const checks = data.options.map(values => {
                expect(values).toHaveLength(dimension);
                const withinConditions = data.conditions.every(condition => {
                    if (condition.quantity === 'cost') {
                        expect(condition.coefficients).toEqual(data.quantities.map(q => q.cost));
                    } else {
                        expect(condition.coefficients).toEqual(values.map(() => 1));
                    }
                    const sum = condition.coefficients.reduce((total, coefficient, index) =>
                        total + coefficient * values[index]!, 0);
                    return satisfiesContextCondition(condition, sum);
                });
                return {withinConditions, whole: values.every(Number.isInteger)};
            });
            expect(checks).toContainEqual({withinConditions: true, whole: true});
            expect(checks).toContainEqual({withinConditions: false, whole: true});
            if (dimension === 3) expect(checks).toContainEqual({withinConditions: true, whole: false});
            setSeed(seed * 7129);
            expect(generator.generate({constraint}).data).toEqual(data);
        }
        const shapes = {
            equation: ['='], inequality: ['<', '≤'], 'system-equations': ['=,='],
            'system-inequalities': ['≥,<', '≥,≤'], mixed: ['=,<', '=,≤'],
            'implicit-two': ['='], 'implicit-three': ['=']
        };
        expect(relationShapes).toEqual(new Set(shapes[constraint]));
    });
});
