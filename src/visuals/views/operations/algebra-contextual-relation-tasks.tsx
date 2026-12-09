import type {ContextualEquationProblem, ContextualInequalityProblem} from '../../../types/problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {growthQuantities} from './growth-model-tasks.tsx';

export function ContextualEquationTask({data, answer}: {data: ContextualEquationProblem; answer: boolean}) {
    if ('upstreamTrip' in data) {
        const {currentKmh: current, distanceKm: distance, hours, stillWaterKmh: still} = data.upstreamTrip;
        return <ExerciseCard title="Model and solve the travel equation">
            <p>A boat travels {distance} km upstream in {hours} hours against a current of {current} km/h.
                Its still-water speed is constant and exceeds the current’s speed.</p>
            <p>Define an unknown, write a travel-time equation and find the still-water speed. Check that the speed is admissible.</p>
            {answer && <WorkedAnswer>
                <p>Let v be still-water speed in km/h. Require v &gt; {current}. Against the current the boat
                    travels at v − {current} km/h, so {distance}/(v − {current}) = {hours}.</p>
                <p>Multiply by the nonzero speed difference. Then v − {current} = {distance}/{hours} =
                    {' '}{still - current}, and v = {still} km/h.</p>
                <p>This speed exceeds the current, and {distance}/{still - current} = {hours} hours as required.</p>
            </WorkedAnswer>}
        </ExerciseCard>;
    }
    if (data.kind === 'growth-model-law') {
        const {initial, factor, percent} = data.exponential;
        const {quantity, unit, time} = growthQuantities[data.context];
        const {input, output} = data.equality;
        return <ExerciseCard title="Model and solve the growth equation">
            <p>{quantity} starts at {initial} {unit}. Each {time} the amount {percent < 0 ? 'decreases' : 'increases'}
                {' '}by {Math.abs(percent)}% of its current value. The model tracks whole {time}s from the start.</p>
            <p>After how many {time}s is the amount exactly {output} {unit}? Write and solve the governing equation.</p>
            {answer && <WorkedAnswer>
                <p>Let t be the nonnegative whole number of elapsed {time}s. The rate changes the amount by a factor
                    of {factor} per {time}, giving {initial} · {factor}<sup>t</sup> = {output}.</p>
                <p>Divide by {initial}. The result is {factor}<sup>t</sup> = {output / initial} =
                    {' '}{factor}<sup>{input}</sup>. Because the positive base differs from 1, the unique solution is t = {input}.</p>
                <p>After {input} {time}{input === 1 ? '' : 's'}, the amount is {output} {unit}.</p>
            </WorkedAnswer>}
        </ExerciseCard>;
    }
    if (data.kind === 'affine-purchase') {
        const {initial, perItem, quantity, total} = data;
        return <ExerciseCard title="Model and solve a cost equation">
            <p>A print shop charges a fixed setup fee of {initial} dollars and {perItem} dollars per poster.
                The total bill is {total} dollars.</p>
            <p>How many posters were printed? Define the unknown and use the exact total to write and solve an equation.</p>
            {answer && <WorkedAnswer>
                <p>Let n be the whole number of posters. The total is {initial} + {perItem}n = {total},
                    so {perItem}n = {total - initial} and n = {quantity}.</p>
                <p>{quantity} is an admissible whole-number count and gives the original bill of {total} dollars.</p>
            </WorkedAnswer>}
        </ExerciseCard>;
    }
    const {difference, width, length, area} = data;
    return <ExerciseCard title="Model and solve an area equation">
        <p>A rectangular garden covers {area} square meters. Its length is {difference} meters greater than its width.</p>
        <p>Find its dimensions. Define the unknown, solve the equation and explain why the dimensions satisfy the situation.</p>
        {answer && <WorkedAnswer>
            <p>Let w be the width in meters, with w &gt; 0. The length is w + {difference}, giving w(w + {difference}) = {area}.</p>
            <p>Rewrite as w² + {difference}w − {area} = 0, or (w − {width})(w + {length}) = 0.
                The roots are {width} and −{length}. Reject the negative width.</p>
            <p>The garden is {width} m wide and {length} m long. Their product is {area} square meters and
                their difference is {difference} meters.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function ContextualInequalityTask({data, answer}: {data: ContextualInequalityProblem; answer: boolean}) {
    const {initial, perItem, budget, inclusive, amount, remainder, maximum} = data;
    const comparison = inclusive ? '≤' : '<';
    return <ExerciseCard title="Model and solve a budget inequality">
        <p>A club pays {initial} dollars as a setup fee and {perItem} dollars for each badge.
            Its total cost must be {inclusive ? 'at most' : 'under'} {budget} dollars.</p>
        <p>Define an unknown, write and solve an inequality, and state how many badges the club can buy.</p>
        {answer && <WorkedAnswer>
            <p>Let n be the whole number of badges, n ≥ 0. Write {initial} + {perItem}n {comparison} {budget}.
                Subtract the setup fee, then divide by the positive price per badge.</p>
            <p>The boundary is ({budget} − {initial})/{perItem} = {amount}{remainder ? ` + ${remainder}/${perItem}` : ''}.
                Keep n {comparison} that boundary.</p>
            <p>Thus any whole number from 0 through {maximum} meets the requirement. Buying {maximum} costs
                {' '}{initial + perItem * maximum} dollars, and one more would cost {initial + perItem * (maximum + 1)} dollars.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
