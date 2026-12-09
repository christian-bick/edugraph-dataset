import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isQuadraticRationalContext} from '../../../types/problem-guards/quadratic-rational-context.ts';
import {evaluatePolynomialAt} from '../../../types/problem-guards/rational-expression-operation.ts';
import {QuadraticRationalContextsGenerator} from './generator.ts';

const generator = new QuadraticRationalContextsGenerator();
const roles = ['model', 'locus', 'dependency'] as const;
const families = ['quadratic', 'rational'] as const;
const fraction = (q: {numerator: number; denominator: number}) => q.numerator / q.denominator;

it.each(families)('derives the exact rule, independent numerical trace and complete locus for %s', family => {
    const kinds = new Set<string>();
    for (const role of roles) for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({family, roles: role});
        kinds.add(data.context.kind);
        expect(data.family).toBe(family);
        expect(isQuadraticRationalContext(data)).toBe(true);
        setSeed(seed);
        expect(generator.generate({family, roles: role}).data).toEqual(data);
        const {context: c, rule, graph, example, domain, relationEvidence} = data;
        const fromSituation = (x: number) => {
            switch (c.kind) {
                case 'garden-plots': return c.plots * x * (x + c.extraLength);
                case 'seating-sections': return c.sections * x * (x + c.extraSeats);
                case 'shared-fee': return c.base + c.shared / x;
                case 'station-budget': return c.base + (c.shared / (x * (x - c.fewerTasks))) * (x - c.fewerTasks);
            }
        };
        expect(fraction(example.output)).toBeCloseTo(fromSituation(example.input), 12);
        expect(example.steps.at(-1)!.result).toEqual(example.output);
        expect(graph.points.map(point => point.x)).toEqual(Array.from({length: domain.maximum - domain.minimum + 1}, (_, i) => domain.minimum + i));
        for (const point of graph.points) {
            expect(fraction(point.y)).toBeCloseTo(fromSituation(point.x), 12);
            for (const form of [rule.original, rule.reduced]) {
                expect(evaluatePolynomialAt(form.numerator, point.x) * point.y.denominator)
                    .toBe(evaluatePolynomialAt(form.denominator, point.x) * point.y.numerator);
            }
        }
        for (const excluded of rule.excludedInputs) expect(evaluatePolynomialAt(rule.original.denominator, excluded)).toBe(0);
        if (family === 'rational') expect(rule.reduced.denominator).toEqual([0, 1]);
        if (c.kind === 'station-budget') {
            expect(rule.excludedInputs).toEqual([0, c.fewerTasks]);
            expect(evaluatePolynomialAt(rule.reduced.denominator, c.fewerTasks)).not.toBe(0);
        }
        if (domain.kind === 'real') {
            const a = graph.points[0], b = graph.control!, end = graph.points.at(-1)!;
            for (const u of [0.2, 0.5, 0.75]) {
                const y = (1-u)**2 * fraction(a.y) + 2*(1-u)*u*fraction(b.y) + u**2*fraction(end.y);
                expect(y).toBeCloseTo(fromSituation(a.x + u * (end.x - a.x)), 10);
            }
        } else expect(graph.control).toBeNull();
        if (role === 'model') expect(relationEvidence).toMatchObject({kind: 'contextual-law', fromContext: example.output, fromRule: example.output});
        else if (role === 'locus') {
            expect(relationEvidence?.kind).toBe('two-variable-locus');
            if (relationEvidence?.kind === 'two-variable-locus') expect(relationEvidence.left).toEqual(relationEvidence.right);
        } else expect(relationEvidence).toBeNull();
    }
    expect([...kinds].sort()).toEqual(family === 'rational' ? ['shared-fee', 'station-budget'] : ['garden-plots', 'seating-sections']);
});

it.each([{}, null, {family: 'rational'}, {family: 'line', roles: 'model'}, {family: 'quadratic', roles: 'wrong'}])('rejects invalid setups', config => {
    expect(() => generator.generate(config as never)).toThrow('quadratic-rational-contexts');
});
