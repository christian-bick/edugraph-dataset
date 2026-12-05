import type {CompoundCard, CompoundCardCondition, CompoundChanceProblem, CompoundEventEvidence, CompoundSimulationProcedure,
    CompoundSimulationTrial} from '../problems.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

export const compoundCardSuits = ['clubs', 'diamonds', 'hearts', 'spades'] as const;
export const compoundCoinRecords = {
    'two-tosses': [['H', 'H'], ['H', 'T'], ['T', 'H'], ['T', 'T']],
    'heads-or-two': [['H'], ['T', 'H'], ['T', 'T']]
} as const;

const integerWithin = (number: unknown, min: number, max: number): number is number =>
    isSafeInteger(number) && number >= min && number <= max;
const isDigit = (number: unknown): number is number => integerWithin(number, 0, 9);
const arraysEqual = (first: unknown, second: readonly unknown[]): boolean => isDenseArray(first)
    && first.length === second.length && first.every((member, index) => member === second[index]);

export function matchesCompoundCard(card: CompoundCard, condition: CompoundCardCondition): boolean {
    const isRed = card.suit === 'diamonds' || card.suit === 'hearts';
    const sameColor = isRed === (condition.color === 'red');
    const face = card.rank >= 11;
    return condition.kind === 'color-and-face' ? sameColor && face : sameColor || face;
}

export function matchesCompoundDice([first, second]: readonly [number, number],
    condition: Extract<CompoundEventEvidence, {kind: 'dice'}>['condition']): boolean {
    return condition.kind === 'sum' ? first + second === condition.total : first === condition.face && second === condition.face;
}

function isCard(value: unknown): value is CompoundCard {
    return isRecord(value) && compoundCardSuits.some(suit => suit === value.suit) && integerWithin(value.rank, 1, 13);
}

function isDeck(value: unknown): value is readonly CompoundCard[] {
    return isDenseArray(value) && value.length === 52 && value.every(isCard)
        && new Set(value.map(({suit, rank}) => `${suit}:${rank}`)).size === 52;
}

function isCardCondition(value: unknown): value is CompoundCardCondition {
    return isRecord(value) && (value.kind === 'color-and-face' || value.kind === 'color-or-face')
        && (value.color === 'red' || value.color === 'black');
}

function isDicePair(value: unknown): value is readonly [number, number] {
    return isDenseArray(value) && value.length === 2 && value.every(face => integerWithin(face, 1, 6));
}

function isDiceCondition(value: unknown): value is Extract<CompoundEventEvidence, {kind: 'dice'}>['condition'] {
    return isRecord(value) && (value.kind === 'sum' ? integerWithin(value.total, 2, 12)
        : value.kind === 'both-dice' && integerWithin(value.face, 1, 6));
}

function isEvent(value: unknown): value is CompoundEventEvidence {
    if (!isRecord(value)) return false;
    const {condition, outcomes, matchingIndices} = value;
    if (value.kind === 'card' && isCardCondition(condition) && isDeck(outcomes)) {
        return arraysEqual(matchingIndices, outcomes.flatMap((card, index) => matchesCompoundCard(card, condition) ? [index] : []));
    }
    if (value.kind !== 'dice' || !isDiceCondition(condition) || !isDenseArray(outcomes) || outcomes.length !== 36
        || !outcomes.every(isDicePair) || new Set(outcomes.map(([first, second]) => `${first}:${second}`)).size !== 36) return false;
    return arraysEqual(matchingIndices, outcomes.flatMap((pair, index) => matchesCompoundDice(pair, condition) ? [index] : []));
}

function isDonorModel(value: unknown): value is Extract<CompoundSimulationProcedure, {kind: 'fixed-donors'}>['model'] {
    if (!isRecord(value)) return false;
    const {typeADigits, otherDigits, typeAProbability} = value;
    return isDenseArray(typeADigits) && typeADigits.length === 4 && typeADigits.every(isDigit)
        && isDenseArray(otherDigits) && otherDigits.length === 6 && otherDigits.every(isDigit)
        && new Set([...typeADigits, ...otherDigits]).size === 10 && isCanonicalSignedRational(typeAProbability)
        && typeAProbability.numerator === 2 && typeAProbability.denominator === 5;
}

function isProcedure(value: unknown): value is CompoundSimulationProcedure {
    if (!isRecord(value)) return false;
    if (value.kind === 'card') return isDeck(value.deck) && isCardCondition(value.condition)
        && value.deck.every(({suit, rank}, index) => suit === compoundCardSuits[Math.floor(index / 13)] && rank === index % 13 + 1);
    if (!isDonorModel(value.model)) return false;
    return value.kind === 'fixed-donors' ? value.trialLength === 3
        : value.kind === 'stopped-donors' && value.qualifyingPosition === 4;
}

/** Consume a tape once, recording every complete trial and leaving any incomplete suffix unscored. */
export function decodeCompoundTrials(procedure: CompoundSimulationProcedure, tape: readonly number[]): CompoundSimulationTrial[] {
    const trials: CompoundSimulationTrial[] = [];
    let start = 0;
    if (procedure.kind === 'card') {
        for (let index = 0; index + 1 < tape.length; index += 2) {
            const cardIndex = tape[index]! * 10 + tape[index + 1]!;
            if (cardIndex >= procedure.deck.length) continue;
            const end = index + 2;
            trials.push({kind: 'card', start, end, cardIndex, hit: matchesCompoundCard(procedure.deck[cardIndex]!, procedure.condition)});
            start = end;
        }
        return trials;
    }
    let observations: ('A' | 'non-A')[] = [];
    for (const [index, digit] of tape.entries()) {
        const typeA = procedure.model.typeADigits.includes(digit);
        observations.push(typeA ? 'A' : 'non-A');
        const fixed = procedure.kind === 'fixed-donors';
        if (fixed ? observations.length < procedure.trialLength : !typeA) continue;
        const end = index + 1;
        const hit = fixed ? observations.every(observation => observation === 'non-A') : observations.length >= procedure.qualifyingPosition;
        trials.push({kind: 'donors', start, end, observations, hit});
        start = end;
        observations = [];
    }
    return trials;
}

function equalFrequency(value: unknown, hits: number, total: number): boolean {
    return isCanonicalSignedRational(value) && BigInt(value.numerator) * BigInt(total) === BigInt(hits) * BigInt(value.denominator);
}

function validCoinRecords(protocol: unknown, records: unknown): boolean {
    if ((protocol !== 'two-tosses' && protocol !== 'heads-or-two') || !isDenseArray(records)) return false;
    const expected = compoundCoinRecords[protocol];
    return records.length === expected.length && expected.every(record => records.some(given => arraysEqual(given, record)));
}

function validDesign(procedures: unknown): boolean {
    if (!isDenseArray(procedures) || !procedures.every(isProcedure)) return false;
    if (procedures.length === 1) return true;
    if (procedures.length !== 2) return false;
    const fixed = procedures.find(procedure => procedure.kind === 'fixed-donors');
    const stopped = procedures.find(procedure => procedure.kind === 'stopped-donors');
    return !!fixed && !!stopped && fixed.model.typeADigits.every(digit => stopped.model.typeADigits.includes(digit));
}

function validTrial(value: unknown, decoded: CompoundSimulationTrial): boolean {
    return isRecord(value) && value.kind === decoded.kind && value.start === decoded.start && value.end === decoded.end
        && value.hit === decoded.hit && (decoded.kind === 'card' ? value.cardIndex === decoded.cardIndex
            : arraysEqual(value.observations, decoded.observations));
}

/** Validate the displayed universe, exact subset or protocol, and recorded simulation evidence. */
export function isCompoundChanceProblem(value: unknown): value is CompoundChanceProblem {
    if (!isRecord(value) || value.kind !== 'compound-chance') return false;
    if (value.profile === 'probability' || value.profile === 'identify') {
        const {evidence} = value;
        if (!isEvent(evidence)) return false;
        if (value.profile === 'identify') return evidence.kind === 'dice' ? evidence.condition.kind === 'both-dice'
            : evidence.condition.kind === 'color-or-face';
        const countingEvent = evidence.kind === 'dice' ? evidence.condition.kind === 'sum' : evidence.condition.kind === 'color-and-face';
        return countingEvent && equalFrequency(value.probability, evidence.matchingIndices.length, evidence.outcomes.length);
    }
    if (value.profile === 'enumerate') return validCoinRecords(value.protocol, value.records);
    if (value.profile === 'design') return validDesign(value.procedures);
    if (value.profile !== 'estimate') return false;
    const {procedure, tape, trials, frequency} = value;
    if (!isProcedure(procedure) || !isDenseArray(tape) || !tape.every(isDigit) || !isDenseArray(trials) || !isRecord(frequency)) return false;
    const expected = decodeCompoundTrials(procedure, tape);
    const hits = expected.filter(trial => trial.hit).length;
    return expected.length > 0 && trials.length === expected.length && trials.every((trial, index) => validTrial(trial, expected[index]!))
        && frequency.hits === hits && frequency.completedTrials === expected.length && equalFrequency(frequency.estimate, hits, expected.length);
}
