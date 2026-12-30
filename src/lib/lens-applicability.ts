import {Area, Scope} from 'edugraph-ts/generated';
import type {LabelDependencyEvaluation} from '../types/label-dependencies.ts';
import {supervisionPolicy as policy, type LensId} from '../validation/lens-supervision.ts';
import {labelLensRegistry} from './label-lenses.ts';
import {capabilitySatisfies} from './ontology.ts';

export interface LensObligation {
    ruleId: string;
    facet: LensId;
    expectation: 'empty' | 'required';
    /** A task may establish a specific member in addition to general family coverage. */
    member?: string;
    /** One claim per role, e.g. one division. A compound task can have several. */
    unique?: boolean;
}

const includes = (members: readonly string[], label: string) => members.includes(label);
const {pairs, measurement, roles, extrema, fractionOperations, score} = policy;

/** Supplement ontology-level obligations only for verified task contracts. Always use
 * resolved Areas, including any removed during final annotation projection. */
export function lensObligations(generator: string, view: string, labels: readonly string[],
    evaluation: LabelDependencyEvaluation): LensObligation[] {
    if (evaluation.context.status !== 'eligible') return [];
    const result: LensObligation[] = [];
    const has = (label: string) => labels.includes(label);
    const areas = evaluation.context.areas;
    const within = (allowed: readonly string[]) => areas.every(area => allowed.includes(area));
    const matches = (entry: {generator: string; views: readonly string[]}) =>
        generator === entry.generator && entry.views.includes(view);
    const requireMember = (ruleId: string, facet: LensId, member?: string, unique = false) =>
        result.push({ruleId, facet, expectation: 'required', ...(member && {member}), ...(unique && {unique})});
    const empty = (ruleId: string, ...ids: LensId[]) => {
        for (const facet of ids) result.push({ruleId, facet, expectation: 'empty'});
    };
    const exactDivision = (multiple = false) => {
        for (const role of policy.integerRoles) {
            requireMember('LD-DIVISION-01', role.type, role.integer, true);
            requireMember('LD-DIVISION-01', role.digits, undefined, !multiple);
        }
    };
    const requireExtrema = () => {
        for (const id of extrema) requireMember('LD-EXTREMA-01', id, undefined, true);
    };
    const single = areas.length === 1 && within(policy.calculation);
    const pair = single && generator === pairs.generator
        && (includes(pairs.bare, view) || includes(pairs.contextual, view));
    const measured = single && generator === measurement.generator && view === measurement.view;
    if (pair || measured) {
        const operation = areas[0];
        requireMember('LD-PAIR-01', 'operandCount', Scope.TwoOperands, true);
        const decimal = labels.some(label => capabilitySatisfies(label, Scope.DecimalNumbers));
        const fraction = labels.some(label => capabilitySatisfies(label, Scope.FractionNumbers));
        const integer = pair || (has(Scope.IntegerNumbers) && !decimal && !fraction);
        if (integer) requireExtrema();
        if (pair) {
            requireMember('LD-PAIR-01', 'numberKind', Scope.IntegerNumbers);
            if (includes(pairs.bare, view)) {
                requireMember('LD-PAIR-01', 'numberRepresentation', Scope.ArabicNumerals);
                requireMember('LD-PAIR-01', 'base', Scope.Base10);
                empty('LD-BARE-01', 'referenceFrames');
            }
        }
        if (operation !== Area.Division) empty('LD-NO-DIVISION-01', ...roles);
        else if (integer) exactDivision();
        else {
            requireMember('LD-MEASURE-DIVISION-01', 'divisorType', Scope.IntegerDivisor, true);
            requireMember('LD-MEASURE-DIVISION-01', 'divisorDigits', Scope.SingleDigitDivisor, true);
            requireMember('LD-MEASURE-DIVISION-01', 'dividendType',
                decimal ? Scope.DecimalDividend : fraction ? Scope.FractionDividend : undefined, true);
        }
    }
    const expression = policy.integerExpressions.find(entry => matches(entry) && within(entry.areas));
    if (expression && areas.some(area => includes(policy.calculation, area))) {
        requireMember('LD-EXPRESSION-01', 'operandCount', expression.count, true);
        requireExtrema();
        if (areas.includes(Area.Division)) exactDivision(expression.count === Scope.ThreeOperands);
        else empty('LD-NO-DIVISION-01', ...roles);
    }
    if (matches(policy.knownFact) && within(policy.knownFact.areas)) {
        if (areas.includes(Area.DivisionKnownFactDerivation)) {
            requireExtrema();
            exactDivision();
        } else if (areas.includes(Area.MultiplicationKnownFactDerivation)) {
            requireExtrema();
            empty('LD-NO-DIVISION-01', ...roles);
        }
    }
    if (includes(policy.sharing, generator) && (areas.includes(Area.PartitiveDivision) || areas.includes(Area.QuotativeDivision))) {
        exactDivision();
        requireExtrema();
    }
    if (includes(policy.divisionTasks, generator) && areas.includes(Area.Division)) {
        for (const role of policy.integerRoles) requireMember('LD-DIVISION-01', role.type, undefined, true);
    }
    // A division algorithm also carries multiplication and subtraction. It must
    // retain division supervision even when no literal Division annotation remains.
    if (areas.some(area => includes(policy.divisionAlgorithms, area))) {
        if (has(Scope.IntegerNumbers) && !labels.some(label => capabilitySatisfies(label, Scope.DecimalNumbers)
            || capabilitySatisfies(label, Scope.FractionNumbers))) exactDivision();
        else for (const role of policy.integerRoles) requireMember('LD-DIVISION-01', role.type);
    }
    // The counterpart can be a fraction, decimal or unknown. Never infer its width.
    for (const role of policy.integerRoles) {
        if (has(role.integer) && !result.some(item => item.facet === role.digits)) {
            requireMember('LD-INTEGER-ROLE-01', role.digits);
        }
    }

    if (policy.pureComparison.some(entry => matches(entry) && within(entry.areas))) {
        empty('LD-COMPARISON-01', 'operandCount', ...extrema, ...roles);
        requireMember('LD-SAME-WHOLE-01', 'referenceFrames', Scope.SingleFrameOfReference);
    }
    if (within(policy.rewriteAreas) && policy.rewrites.some(entry => matches(entry) && areas.includes(entry.area))) {
        empty('LD-REWRITE-01', 'referenceFrames', ...roles);
    }
    if (generator === fractionOperations.generator && within(fractionOperations.areas)) {
        const contextual = includes(fractionOperations.contextual, view);
        if (includes(fractionOperations.calculation, view) || contextual) {
            empty('LD-NO-DIVISION-01', ...roles);
            if (contextual && (areas.includes(Area.Addition) || areas.includes(Area.Subtraction))) {
                requireMember('LD-SAME-WHOLE-01', 'referenceFrames', Scope.SingleFrameOfReference);
            } else if (!contextual || areas.includes(Area.Multiplication)) empty('LD-FRACTION-MODEL-01', 'referenceFrames');
        }
    }
    if (generator === score.generator && view === score.view && areas.includes(Area.ArithmeticEvaluation)
        && within(score.areas)) empty('LD-SCORE-01', 'referenceFrames', ...roles);
    if (policy.qualitative.some(([g, v, allowed]) => generator === g && view === v && within(allowed))) {
        empty('LD-QUALITATIVE-01', 'numberKind', 'range', 'sign', 'zero', 'base', 'numberRepresentation',
            'operandCount', ...roles, ...extrema);
    }
    return result;
}

const members = new Map(labelLensRegistry.snapshot.lenses.map(lens => [lens.id, new Set(lens.members)]));

export function obligationFailure(obligation: LensObligation, labels: readonly string[]) {
    const {facet, member, expectation} = obligation;
    const supplied = labels.filter(label => members.get(facet)!.has(label));
    if (expectation === 'empty') return supplied.length ? 'The reviewed task excludes this lens.' : undefined;
    if (obligation.unique && supplied.length > 1) return 'The reviewed task requires a single member.';
    if (member && !supplied.includes(member)) return 'Required member absent: ' + member;
    if (!supplied.length) return 'Required lens has no annotation.';
    return undefined;
}
