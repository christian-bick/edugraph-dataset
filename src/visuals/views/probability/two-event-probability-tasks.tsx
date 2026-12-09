import type {TwoEventProbabilityProblem} from '../../../types/two-event-probability-problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

type Mode = 'IndependenceProduct' | 'ConditionalRatio' | 'ConditionalIndependence' | 'EverydayEvent' | 'ConditionalOutcomes' | 'CompoundRule';
type Props = {mode: Mode; data: TwoEventProbabilityProblem; answer: boolean};

const titles: Record<Mode, string> = {
    IndependenceProduct: 'Test event independence',
    ConditionalRatio: 'Explain a conditional probability',
    ConditionalIndependence: 'Does learning one event change the chances?',
    EverydayEvent: 'Explain these chances in context',
    ConditionalOutcomes: 'Find the chance inside a group',
    CompoundRule: 'Find a compound probability'
};

export function TwoEventProbabilityTask({mode, data, answer}: Props) {
    const {both, onlyA, onlyB, neither, reversed, context, profile} = data;
    const a = both + onlyA;
    const b = both + onlyB;
    const total = a + onlyB + neither;
    const independent = both * total === a * b;
    const characteristicA = context === 'cards' ? 'blue' : 'striped';
    const characteristicB = context === 'cards' ? 'starred' : 'numbered';
    const group = reversed ? characteristicA : characteristicB;
    const event = reversed ? characteristicB : characteristicA;
    const denominator = reversed ? a : b;
    const reverseDenominator = reversed ? b : a;
    const probabilityA = `${a}/${total}`;
    const probabilityB = `${b}/${total}`;
    const probabilityBoth = `${both}/${total}`;
    const pAGivenB = `${both}/${b}`;
    const pBGivenA = `${both}/${a}`;
    const frequencies = <p>Of the {total} {context}, {both} have both properties, {onlyA} are {characteristicA} only,
        {' '}{onlyB} are {characteristicB} only, and {neither} have neither property.</p>;
    const marginals = <p>P(A) = {probabilityA}, P(B) = {probabilityB} and P(A and B) = {probabilityBoth}.</p>;
    const conditionalComparison = <p>P(A given B) = {pAGivenB} {independent ? '=' : '≠'} {probabilityA} = P(A).
        {' '}P(B given A) = {pBGivenA} {independent ? '=' : '≠'} {probabilityB} = P(B).</p>;
    const groupFraction = <p>The possible outcomes are the {denominator} {group} {context}. Of these, {both} are
        {' '}{event}. The probability is {both}/{denominator}, the chance that the draw is {event}
        {' '}when it is already known to be {group}.</p>;

    return <ExerciseCard title={titles[mode]}>
        <p>One of the {total} {context} in a box is drawn uniformly. Event A means it is {characteristicA}.
            Event B means it is {characteristicB}.</p>
        {mode === 'IndependenceProduct' ? marginals : frequencies}
        {mode === 'IndependenceProduct' && <>
            <p>Are A and B independent? Compare the joint probability to the product of the marginals.</p>
            {answer && <WorkedAnswer>
                <p>P(A) × P(B) = ({probabilityA})({probabilityB}) = {a * b}/{total ** 2}.</p>
                <p>P(A and B) = {both * total}/{total ** 2}.</p>
                <p>The two fractions {independent ? 'are equal' : 'differ'}, so the events are
                    {' '}{independent ? 'independent' : 'dependent'}.</p>
            </WorkedAnswer>}
        </>}
        {mode === 'ConditionalRatio' && <>
            <p>Which outcomes remain once you know that the draw is {group}? Explain why the conditional
                probability divides the joint probability by the probability of the conditioning event.</p>
            {answer && <WorkedAnswer>
                <p>Only the {denominator} {group} {context} remain. Their original mass is {denominator}/{total}.
                    Divide each remaining probability by this mass so the remaining probabilities sum to 1.</p>
                <p>The joint outcomes have original mass {probabilityBoth}. After dividing by {denominator}/{total},
                    their conditional mass is ({probabilityBoth}) ÷ ({denominator}/{total}) = {both}/{denominator}.</p>
            </WorkedAnswer>}
        </>}
        {mode === 'ConditionalIndependence' && <>
            <p>Compare P(A given B) with P(A) and P(B given A) with P(B). What does learning either event tell
                you about the chance of the other?</p>
            {answer && <WorkedAnswer>
                {conditionalComparison}
                <p>Knowing either property {independent ? 'leaves' : 'changes'} the chance of the other
                    {independent ? ' unchanged' : ''}. These events are {independent ? 'independent' : 'dependent'}.</p>
            </WorkedAnswer>}
        </>}
        {mode === 'EverydayEvent' && (profile === 'conditional' ? <>
            <p>You are told that the draw is {group}. Which of these chance statements uses that information?
                Explain how the questions differ.</p>
            <ol className="list-decimal pl-6">
                <li>Is a {group} draw also {event}?</li><li>Is a {event} draw also {group}?</li>
            </ol>
            {answer && <WorkedAnswer>
                <p>The first question starts with the {group} {context}. It asks how many in that group are
                    also {event}, which is {both} out of {denominator}.</p>
                <p>The second starts with the {event} {context}. It asks how many of those are also {group},
                    which is {both} out of {reverseDenominator}.</p>
            </WorkedAnswer>}
        </> : <>
            <p>Does learning that the draw is {characteristicA} change the chance that it is {characteristicB}?
                Explain in your own words.</p>
            {answer && <WorkedAnswer>
                <p>{b} out of all {total} {context} are {characteristicB}. Within the {a} {characteristicA}
                    {' '}{context}, {both} are {characteristicB}.</p>
                <p>These are {independent ? 'the same fraction' : 'different fractions'}. Knowing the draw is
                    {' '}{characteristicA} {independent ? 'does not change' : 'changes'} the chance that it is {characteristicB}.</p>
            </WorkedAnswer>}
        </>)}
        {mode === 'ConditionalOutcomes' && <>
            <p>Given that the draw is {group}, find the probability that it is also {event}. Interpret the
                fraction in terms of the {context} in the box.</p>
            {answer && <WorkedAnswer>{groupFraction}</WorkedAnswer>}
        </>}
        {mode === 'CompoundRule' && (profile === 'addition' ? <>
            <p>Use the addition rule to find the chance of drawing a {characteristicA} or {characteristicB}
                {' '}item, including an item with both properties. Interpret the result.</p>
            {answer && <WorkedAnswer>
                <p>P(A or B) = {probabilityA} + {probabilityB} − {probabilityBoth} = {a + b - both}/{total}.</p>
                <p>The overlap has {both} outcomes. Subtracting the overlap counts each qualifying outcome once.
                    The fraction is the chance that the draw has at least one of the two properties.</p>
            </WorkedAnswer>}
        </> : <>
            <p>Find the chance of drawing an item with both properties. Use the multiplication rule in both
                conditioning orders, then explain what the result means.</p>
            {answer && <WorkedAnswer>
                <p>P(A) × P(B given A) = ({probabilityA})({pBGivenA}) = {probabilityBoth}.</p>
                <p>P(B) × P(A given B) = ({probabilityB})({pAGivenB}) = {probabilityBoth}.</p>
                <p>Both orders count the same joint event. Exactly {both} of the {total} uniform outcomes have
                    both properties.</p>
                {!independent && <p>The events are dependent. The product of the two unconditional probabilities
                    gives {a * b}/{total ** 2}, which differs from {probabilityBoth}.</p>}
            </WorkedAnswer>}
        </>)}
    </ExerciseCard>;
}
