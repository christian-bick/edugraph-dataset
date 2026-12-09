import type {CombinatorialEventSelectionsProblem, SelectionCount} from '../../../types/combinatorial-event-problems.ts';
import {isCombinatorialEvent} from '../../../types/problem-guards/combinatorial-event.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {exactNumericValue} from '../operations/numerical-power-expression-format.tsx';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

type Props = {data:CombinatorialEventSelectionsProblem;answer:boolean};
const check = (id:string,data:CombinatorialEventSelectionsProblem) => {
    validateProblemData(id,data,['entrants','event','favorable','total']);
    if (!isCombinatorialEvent(data)) throw new ViewValidationError(id,'Check the entrants, event constraints, sample-space basis and counts.');
};
function Situation({d}: {d:CombinatorialEventSelectionsProblem}) {
    const [a,b] = d.designated, e = d.event;
    return <><p>The {d.entrants.length} entrants are {d.entrants.join(', ')}.</p>
        <p>{e.kind === 'podium' ? <>Award {d.k} distinct podium places by drawing one name at a time without replacement.
            Each remaining name has the same chance on each draw.</>
            : e.kind === 'lineup' ? <>Shuffle all the entrants into a single lineup. Every complete order is equally likely.</>
                : <>Choose a {d.k}-person committee at random. Every subset of that size is equally likely. The members have no separate offices.</>}</p>
        <p className="rounded border-l-4 border-indigo-500 bg-indigo-50 px-3 py-2"><strong>Event</strong>　{e.kind === 'podium' ?
            <>{a} is in place {e.fixedPlace} and {b} receives another podium place.</>
            : e.kind === 'lineup' ? e.rule === 'ordered-adjacent' ? <>{a} stands immediately before {b}.</> : <>{a} stands first and {b} stands last.</>
                : e.rule === 'include-both' ? <>Both {a} and {b} are on the committee.</> : <>{a} is on the committee and {b} is left out.</>}</p>
    </>;
}
function Method({d}: {d:CombinatorialEventSelectionsProblem}) {
    return <p>{d.event.kind === 'podium' ? <>Swapping winners changes their places. Use an ordered selection without repetition of {d.k} from {d.entrants.length}.</>
        : d.event.kind === 'lineup' ? <>Swapping any two people changes the lineup. All {d.k} people are arranged, so use permutations of the full group.</>
            : <>Listing the same committee in a different order gives the same group. Use combinations of {d.k} distinct people.</>}</p>;
}
function formula(count:SelectionCount) {
    const notation = count.method === 'permutation' ? count.n+'!' : (count.method === 'combination' ? 'C' : 'P')+'('+count.n+', '+count.k+')';
    const factors = count.numeratorFactors.join(' · ') || '1', divisor = count.denominatorFactors.join(' · ');
    const expansion = divisor ? '('+factors+')/('+divisor+')' : factors;
    return count.multiplier === 1 ? notation+' = '+expansion+' = '+count.result :
        count.multiplier+' · '+notation+' = '+count.multiplier+' · ('+expansion+') = '+count.result;
}
function Favorable({d}: {d:CombinatorialEventSelectionsProblem}) {
    const [a,b] = d.designated, e = d.event;
    return <><p>{e.kind === 'podium' ? <>Fix {a} in place {e.fixedPlace}. Choose a place for {b} from the
        {' '}{d.favorable.multiplier} remaining {d.favorable.multiplier === 1 ? 'place' : 'places'}.
        Fill the remaining {d.favorable.k} {d.favorable.k === 1 ? 'place' : 'places'} in order from the {d.favorable.n} remaining entrants.</>
        : e.kind === 'lineup' ? e.rule === 'ordered-adjacent' ? <>Treat {a} immediately followed by {b} as one block.
            Its internal order is fixed. Arrange this block with the other {d.entrants.length-2} entrants as {d.favorable.n} units.</>
            : <>Fix {a} first and {b} last. Arrange all {d.favorable.n} remaining people in the middle.</>
            : <>{e.rule === 'include-both' ? 'Reserve seats for both '+a+' and '+b+'.' : 'Reserve one seat for '+a+' and remove '+b+' from consideration.'}
                {' '}Choose the other {d.favorable.k} members from the remaining {d.favorable.n} without ordering them.</>}</p>
        <p>The favorable count is {formula(d.favorable)}.</p></>;
}
export function CountingBasedEventProbability({data,answer}: Props) {
    check('counting-based-event-probability',data);
    return <ExerciseCard title="Find the probability by counting">
        <Situation d={data}/>
        <p>Does order matter? Identify the counting method, count the favorable and total outcomes on the same basis,
            and use those counts to find the event probability.</p>
        {answer && <WorkedAnswer><Method d={data}/><p>The total number of equally likely configurations is {formula(data.total)}.</p>
            <Favorable d={data}/><p>P(event) = {data.favorable.result}/{data.total.result} = <strong>{exactNumericValue(data.probability)}</strong>.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
export function SelectionCountProblem({data,answer}: Props) {
    check('selection-count-problem',data);
    return <ExerciseCard title="Count the configurations that meet the condition">
        <Situation d={data}/>
        <p>How many possible {data.event.kind === 'committee' ? 'committees' : data.event.kind === 'lineup' ? 'lineups' : 'podium assignments'}
            {' '}satisfy the event? Identify the counting method, explain the role of order, and calculate the number.</p>
        {answer && <WorkedAnswer><Method d={data}/><Favorable d={data}/>
            <p><strong>{data.favorable.result} {data.favorable.result === 1 ? 'configuration meets' : 'configurations meet'} the condition.</strong></p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
