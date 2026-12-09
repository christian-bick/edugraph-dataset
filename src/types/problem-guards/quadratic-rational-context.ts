import type {AlgebraicScalar} from '../problems.ts';
import type {NonlinearGraphPoint, NonlinearQuantityContext, NonlinearRelationEvidence, NonlinearRuleFraction, NonlinearRuleStep, QuadraticRationalContextProblem} from '../quadratic-rational-context-problems.ts';
import {addAffineScalars, affineScalar, divideAffineScalars, multiplyAffineScalars, subtractAffineScalars} from './algebra-affine.ts';
import {combinePolynomials} from './polynomial-operation.ts';
import {evaluatePolynomialAt, splitPolynomial} from './rational-expression-operation.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const q = (n: number) => affineScalar(BigInt(n), 1n);
const quantity = (name: string, symbol: string, unit: string) => ({name, symbol, unit});
const positive = (n: unknown): n is number => isSafeInteger(n) && n > 0;
const ops = {add: addAffineScalars, subtract: subtractAffineScalars, multiply: multiplyAffineScalars, divide: divideAffineScalars};
function step(operation: NonlinearRuleStep['operation'], left: AlgebraicScalar, right: AlgebraicScalar): NonlinearRuleStep {
    return {operation, left, right, result: ops[operation](left, right)};
}

function isContext(c: unknown): c is NonlinearQuantityContext {
    if (!isRecord(c)) return false;
    switch (c.kind) {
        case 'garden-plots': return positive(c.plots) && positive(c.extraLength);
        case 'seating-sections': return positive(c.sections) && positive(c.extraSeats);
        case 'shared-fee': return positive(c.base) && positive(c.shared);
        case 'station-budget': return positive(c.base) && positive(c.shared) && positive(c.fewerTasks);
        default: return false;
    }
}

function ruleData(c: NonlinearQuantityContext): Pick<QuadraticRationalContextProblem, 'family' | 'input' | 'output' | 'rule'> {
    if (c.kind === 'garden-plots' || c.kind === 'seating-sections') {
        const garden = c.kind === 'garden-plots';
        const groups = garden ? c.plots : c.sections, extra = garden ? c.extraLength : c.extraSeats;
        const reduced: NonlinearRuleFraction = {numerator: combinePolynomials([0, groups], [extra, 1], 'product'), denominator: [1]};
        return {family: 'quadratic', input: garden ? quantity('width of each plot', 'w', 'm') : quantity('rows per section', 'n', 'rows'),
            output: garden ? quantity('total planting area', 'A', 'm²') : quantity('total seating capacity', 'S', 'seats'),
            rule: {original: reduced, reduced, excludedInputs: []}};
    }
    const simple = c.kind === 'shared-fee';
    const reduced: NonlinearRuleFraction = {numerator: [c.shared, c.base], denominator: [0, 1]};
    const factor = simple ? [1] as const : splitPolynomial([c.fewerTasks]).coefficients;
    const original = {numerator: combinePolynomials(reduced.numerator, factor, 'product'), denominator: combinePolynomials(reduced.denominator, factor, 'product')};
    return {family: 'rational', input: simple ? quantity('group size', 'n', 'people') : quantity('number of stations', 'n', 'stations'),
        output: simple ? quantity('fee per person', 'c', 'dollars') : quantity('budget per station', 'b', 'dollars'),
        rule: {original, reduced, excludedInputs: simple ? [0] : [0, c.fewerTasks]}};
}

function trace(c: NonlinearQuantityContext, input: number): readonly NonlinearRuleStep[] {
    const x = q(input);
    if (c.kind === 'garden-plots' || c.kind === 'seating-sections') {
        const span = step('add', x, q(c.kind === 'garden-plots' ? c.extraLength : c.extraSeats));
        const perGroup = step('multiply', x, span.result);
        return [span, perGroup, step('multiply', q(c.kind === 'garden-plots' ? c.plots : c.sections), perGroup.result)];
    }
    if (c.kind === 'shared-fee') {
        const share = step('divide', q(c.shared), x);
        return [share, step('add', q(c.base), share.result)];
    }
    const perStation = step('subtract', x, q(c.fewerTasks));
    const tasks = step('multiply', x, perStation.result);
    const perTask = step('divide', q(c.shared), tasks.result);
    const share = step('multiply', perStation.result, perTask.result);
    return [perStation, tasks, perTask, share, step('add', q(c.base), share.result)];
}

export function quadraticRationalContext(context: NonlinearQuantityContext, minimum: number, maximum: number, exampleInput: number,
    roles: 'model' | 'locus' | 'dependency'): QuadraticRationalContextProblem {
    const kind = context.kind === 'garden-plots' ? 'real' : 'integer';
    const model = ruleData(context);
    const {numerator, denominator} = model.rule.reduced;
    const value = (x: number) => affineScalar(BigInt(evaluatePolynomialAt(numerator, x)), BigInt(evaluatePolynomialAt(denominator, x)));
    const point = (x: number): NonlinearGraphPoint => ({x, y: value(x)});
    const first = point(minimum);
    const points = [first, ...Array.from({length: maximum - minimum}, (_, i) => point(minimum + i + 1))] as const;
    // The control point lies on both endpoint tangents. Its ordinate generally differs from f(midpoint).
    const leftSlope = kind === 'real' ? BigInt(numerator[1]!) + 2n * BigInt(numerator[2]!) * BigInt(minimum) : 0n;
    const control = kind === 'real' ? {x: (minimum + maximum) / 2,
        y: affineScalar(2n * BigInt(first.y.numerator) + leftSlope * BigInt(maximum - minimum), 2n)} : null;
    const example = {input: exampleInput, output: value(exampleInput), steps: trace(context, exampleInput)};
    const relationEvidence: NonlinearRelationEvidence = roles === 'model'
        ? {kind: 'contextual-law', independent: model.input.symbol, dependent: model.output.symbol, input: exampleInput,
            fromContext: example.steps.at(-1)!.result, fromRule: example.output}
        : roles === 'locus' ? {kind: 'two-variable-locus', horizontal: model.input.symbol, vertical: model.output.symbol,
            point: point(exampleInput), left: multiplyAffineScalars(q(evaluatePolynomialAt(denominator, exampleInput)), example.output),
            right: q(evaluatePolynomialAt(numerator, exampleInput))} : null;
    return {kind: 'quadratic-rational-context', ...model, context, domain: {kind, minimum, maximum}, example, relationEvidence, graph: {points, control}};
}

function includesWitness(value: unknown, evidence: unknown): boolean {
    if (isDenseArray(evidence)) return isDenseArray(value) && value.length === evidence.length && evidence.every((item, i) => includesWitness(value[i], item));
    if (isRecord(evidence)) return isRecord(value) && Object.entries(evidence).every(([key, item]) => includesWitness(value[key], item));
    return Object.is(value, evidence);
}

export function isQuadraticRationalContext(value: unknown): value is QuadraticRationalContextProblem {
    if (!isRecord(value) || !isContext(value.context) || !isRecord(value.domain) || !isRecord(value.example)) return false;
    const {minimum, maximum} = value.domain, x = value.example.input;
    // Finite displayed graphs contain at most 17 integer abscissae, including both endpoints.
    if (!positive(minimum) || !positive(maximum) || maximum <= minimum || maximum - minimum > 16
        || !isSafeInteger(x) || x < minimum || x > maximum || value.context.kind === 'station-budget' && minimum <= value.context.fewerTasks) return false;
    try {
        const evidence = value.relationEvidence;
        const roles = evidence === null ? 'dependency' : isRecord(evidence) && evidence.kind === 'contextual-law' ? 'model' : 'locus';
        return includesWitness(value, quadraticRationalContext(value.context, minimum, maximum, x, roles));
    } catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
}
