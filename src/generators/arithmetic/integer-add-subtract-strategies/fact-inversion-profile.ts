import {Area} from 'edugraph-ts';
import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import {hasCanonicalRangeWitness, type CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {SubtractionThinkAdditionProblem} from '../../../types/problems.ts';
import {operandWidthLabels} from '../../operand-width-labels.ts';
import {buildFlexibleStrategy, flexibleStrategyRows} from './domain.ts';

const ranges = canonicalRangeProfiles.filter(({range}) => range.max === 20 && [0, 5].includes(range.min));

function factFromStrategy(anchor: number, tail: number): SubtractionThinkAdditionProblem {
    const data = buildFlexibleStrategy('subtraction-think-addition', anchor, tail);
    if (data.strategy !== 'subtraction-think-addition') {
        throw new GeneratorValidationError('integer-add-subtract-strategies', 'Expected a whole–part subtraction relation.');
    }
    return {...data, knownAdditionFact: {firstAddend: data.rightOperand, secondAddend: data.answer, sum: data.leftOperand}};
}

const facts = ranges.flatMap(({range}) => flexibleStrategyRows('subtraction-think-addition', range)
    .flatMap(row => Array.from({length: row.maximum - row.minimum + 1}, (_, index) => factFromStrategy(row.anchor, row.minimum + index))));

/** Range and width describe the given addition fact and its inverse, without the legacy working steps. */
export const factInversionProfiles = ranges.flatMap(({labels: bounds, range}) => {
    const groups = new Map<string, {widths: string[]; cases: SubtractionThinkAdditionProblem[]}>();
    let total = 0;
    for (const data of facts) {
        const {leftOperand, rightOperand, answer} = data;
        if (!hasCanonicalRangeWitness([leftOperand, rightOperand, answer], range)) continue;
        const widths = operandWidthLabels([leftOperand, rightOperand], [rightOperand, answer]);
        const key = widths.join('|');
        const group = groups.get(key) ?? {widths, cases: []};
        group.cases.push(data);
        groups.set(key, group);
        total++;
    }
    return [...groups.values()].map(({widths, cases}) => ({
        labels: [Area.SubtractionThinkAddition, Area.Equation, ...bounds, ...widths],
        range,
        cases,
        weight: cases.length / total
    }));
}).map(({range, ...profile}, group) => ({
    ...profile,
    value: {strategy: 'subtraction-known-addition-fact' as const, range, group}
}));

export function drawFactInversion(range: CanonicalNumericRange, group: number): SubtractionThinkAdditionProblem {
    const profile = factInversionProfiles[group];
    const expected = profile?.value.range;
    if (!range || !expected || range.min !== expected.min || range.max !== expected.max
        || range.maximumAbove !== expected.maximumAbove || range.minimumBelow !== expected.minimumBelow) {
        throw new GeneratorValidationError('integer-add-subtract-strategies', 'Expected a reviewed range and width profile for a known addition fact.');
    }
    return structuredClone(profile.cases[Math.floor(random() * profile.cases.length)]!);
}
