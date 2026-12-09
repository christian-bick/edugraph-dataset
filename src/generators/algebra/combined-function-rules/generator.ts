import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {FunctionInputInterval, FunctionRuleExpression as Expr} from '../../../types/combined-function-problems.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ArithmeticOperation, CombinedFunctionProblem} from '../../../types/problems.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {intersect, preimage} from './domains.ts';
import {CombinedFunctionRulesGeneratorSchema, type CombinedFunctionRulesGeneratorConfig as Config} from './spec.ts';

const id = 'combined-function-rules';
const choose = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)]!;
const exact = (n: number) => makeSignedRational(n, 1);
const variable: Expr = {kind: 'input'};
const integer = (value: number): Expr => ({kind: 'integer', value});
const binary = (operation: ArithmeticOperation, left: Expr, right: Expr): Expr => ({kind: 'binary', operation, left, right});
const shift = (e: Expr, n: number): Expr => n === 0 ? e : binary(n > 0 ? 'addition' : 'subtraction', e, integer(Math.abs(n)));
const scale = (e: Expr, n: number): Expr => n === 1 ? e : binary('multiplication', integer(n), e);
const families = ['affine', 'factors', 'reciprocal', 'root', 'exponential'] as const;

function interval(lo: number, hi: number, exclusions: readonly number[], includeLo: boolean, includeHi: boolean): FunctionInputInterval {
    return {kind: 'interval', lower: {value: exact(lo), inclusive: includeLo}, upper: {value: exact(hi), inclusive: includeHi},
        excluded: [...new Set(exclusions)].filter(x => lo < x && x < hi).sort((a, b) => a - b).map(exact)};
}

export class CombinedFunctionRulesGenerator implements ProblemGenerator<CombinedFunctionProblem, Config> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = CombinedFunctionRulesGeneratorSchema;

    generate(config: Config): ProblemStub<CombinedFunctionProblem> {
        validateConfigFields(id, config, ['profile']);
        if (config.profile !== 'arithmetic' && config.profile !== 'composition') throw new GeneratorValidationError(id, 'Unknown function combination profile.');
        const family = choose(config.profile === 'arithmetic' ? [...families, 'factors'] as const : [...families, 'root', 'reciprocal'] as const);
        const z = choose([-1, 0, 1]), w = z + choose([1, 2, 3]), a = choose([-2, -1, 1, 2]);
        const k = choose([2, 3]), h = choose([-1, 0, 1, 2]);
        const operation = choose(['addition', 'subtraction', 'multiplication', 'division'] as const);
        // The shared g(x) = a(x − z) works both as a component at the same input and as the inner stage.
        const gRule = scale(shift(variable, -z), a);
        const gDomain = interval(-5, 5, [choose([-3, 3])], choose([false, true]), choose([false, true]));
        const fDomain = interval(family === 'root' ? h : -4, 4, family === 'reciprocal' ? [-2, h] : [-2],
            family === 'root' || choose([false, true]), choose([false, true]));
        const outer = (input: Expr): Expr => {
            switch (family) {
                case 'affine': return shift(scale(input, k), h);
                case 'factors': return binary('multiplication', shift(input, -z), shift(input, -w));
                case 'reciprocal': return binary('division', integer(k), shift(input, -h));
                case 'root': return {kind: 'square-root', argument: shift(input, -h)};
                case 'exponential': return {kind: 'exponential', base: k, argument: input};
            }
        };
        const fRule = outer(variable);
        const denominatorZero = operation === 'division' ? exact(z) : null;
        const simplified = operation === 'division' && family === 'factors'
            ? a === 1 ? shift(variable, -w) : binary('division', shift(variable, -w), integer(a)) : null;
        const outerPreimage = preimage(fDomain, exact(a), exact(-a * z));
        return {data: {kind: id, f: {rule: fRule, domain: fDomain}, g: {rule: gRule, domain: gDomain},
            arithmetic: {operation, rule: binary(operation, fRule, gRule), simplified, denominatorZero,
                domain: intersect(fDomain, gDomain, denominatorZero)},
            composition: {rule: outer(gRule), outerPreimage, domain: intersect(gDomain, outerPreimage, null)}}};
    }
}
