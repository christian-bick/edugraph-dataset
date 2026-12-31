import {Area, Scope} from 'edugraph-ts';
import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import type {ArithmeticRecurrencePatternProblem} from '../../../types/problems.ts';
import {operandWidthLabels} from '../../operand-width-labels.ts';
import {patternDomain, type PatternProperty} from './domain.ts';

const laws = {
    commutative: [Area.CommutativeLaw],
    associative: [Area.AssociativeLaw, Scope.ThreeOperands],
    distributive: [Area.DistributiveLaw, Scope.ThreeOperands, Scope.FourOperands]
};
const ranges = canonicalRangeProfiles.filter(({range}) => range.max <= 10000 && [0, 5].includes(range.min));
const relations = [[Area.PatternGeneration], [Area.EmergentFeatureRecognition],
    [Area.PatternGeneration, Area.EmergentFeatureRecognition]] as const;
type Endpoint = ArithmeticRecurrencePatternProblem['selectedTermIndex'];

function endpoints(relation: readonly Area[], property: PatternProperty | false): Endpoint[] {
    if (!relation.includes(Area.EmergentFeatureRecognition)) return [2, 3, 4];
    // Classification and combined generation/explanation assess the fourth term.
    return property && !relation.includes(Area.PatternGeneration) ? [undefined] : [3];
}

function assessedWidths(data: ArithmeticRecurrencePatternProblem, endpoint: Endpoint) {
    const {recurrence, terms, lawWitness} = data;
    const expressions: (readonly number[])[] = [];
    if (endpoint !== undefined) expressions.push(recurrence.kind === 'position-multiple'
        ? [endpoint, recurrence.factor] : [terms[endpoint - 1]!, recurrence.operand]);
    if (lawWitness) expressions.push(lawWitness.law === 'distributive'
        ? [lawWitness.multiplier, ...lawWitness.addends] : lawWitness.operands);
    return operandWidthLabels(...expressions).filter(label => label !== Scope.SingleDigitSmallestOperand);
}

type Transition = {index: number; selectedTermIndex?: Endpoint};

/** Preserve the uniform original range choice, then the joint sequence and endpoint distribution. */
export const patternProfiles = (['addition', 'multiplication'] as const).flatMap(operation =>
    ([false, 'commutative', 'associative', 'distributive'] as const).flatMap(property =>
        ranges.flatMap(({range, labels}) => {
            const domain = patternDomain(operation, property, range);
            if (!domain.length) return [];
            return relations.flatMap(relation => {
                const positions = endpoints(relation, property);
                const groups = new Map<string, {widths: string[]; transitions: Transition[]}>();
                domain.forEach((data, index) => {
                    for (const selectedTermIndex of positions) {
                        const widths = assessedWidths(data, selectedTermIndex);
                        const key = widths.join('|');
                        const group = groups.get(key) ?? {widths, transitions: []};
                        group.transitions.push(selectedTermIndex === undefined ? {index} : {index, selectedTermIndex});
                        groups.set(key, group);
                    }
                });
                return [...groups.values()].map(({widths, transitions}) => ({
                    labels: [operation === 'addition' ? Area.Addition : Area.Multiplication, ...relation,
                        ...(property ? laws[property] : []),
                        property === 'distributive' ? Scope.NumbersWithZero : Scope.NumbersWithoutZero,
                        ...labels, ...widths],
                    value: {operation, property, range, transitions},
                    weight: transitions.length / (domain.length * positions.length)
                }));
            });
        })));

/** Completed constant-transition recurrences assess every shown transition. */
export const ruleDescriptionProfiles = (['addition', 'multiplication'] as const).flatMap(operation =>
    ranges.flatMap(({range, labels}) => {
        const domain = patternDomain(operation, false, range);
        const groups = new Map<string, {widths: string[]; transitions: Transition[]}>();
        domain.forEach(({recurrence, terms}, index) => {
            if (recurrence.kind === 'position-multiple') throw new Error('Expected a constant-transition recurrence.');
            const operand = recurrence.operand;
            const expressions = terms.slice(0, -1).map(term => [term, operand]);
            const widths = operandWidthLabels(...expressions).filter(label => label !== Scope.SingleDigitSmallestOperand);
            const key = widths.join('|');
            const group = groups.get(key) ?? {widths, transitions: []};
            group.transitions.push({index});
            groups.set(key, group);
        });
        return [...groups.values()].map(({widths, transitions}) => ({
            labels: [operation === 'addition' ? Area.Addition : Area.Multiplication, Scope.NumbersWithoutZero, ...labels, ...widths],
            value: {operation, property: false as const, range, transitions},
            weight: transitions.length / domain.length
        }));
    }));
