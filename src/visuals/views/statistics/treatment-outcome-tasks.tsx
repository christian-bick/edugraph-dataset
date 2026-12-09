import type {RandomizedTreatmentProblem} from '../../../types/problems.ts';
import {validateProblemData} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {SimulatedFrequencies} from './simulation-frequency-table.tsx';

export function TreatmentTask({
    data,
    task,
    answer
}: {
    data: RandomizedTreatmentProblem;
    task: 'compare' | 'test';
    answer: boolean;
}) {
    validateProblemData(task === 'compare' ? 'treatment-outcome-comparison' : 'treatment-randomization-test', data, [
        'statistic',
        'groupSize',
        'groups',
        'groupSums',
        'difference',
        'tail',
        'reference',
        'extreme',
        'alphaPercent',
        'significant'
    ]);
    const mean = data.statistic === 'mean',
        m = data.groupSize,
        [a, b] = data.groups;
    const value = (num: number) => String(num / m);
    const unit = mean ? 'points' : 'in success proportion';
    const tail =
        data.tail === 'greater'
            ? 'at least the observed A − B'
            : data.tail === 'less'
              ? 'at most the observed A − B'
              : 'at least as large in absolute value as the observed A − B';
    return (
        <ExerciseCard
            title={
                task === 'compare' ? 'Compare two randomized treatments' : 'Assess a treatment difference by randomization'
            }
        >
            <p>
                {2 * m} volunteers tried two practice methods. The team shuffled {m} A slips and {m} B slips, then dealt one
                per person. Every allocation of {m} to A was equally likely.
            </p>
            <p>
                {mean
                    ? 'The outcome was the number of correct answers on a 10-item quiz.'
                    : 'The outcome was success on the final task (1 = success, 0 = otherwise).'}{' '}
                A used spaced practice and B used one block of practice.
            </p>
            <p className="rounded border border-slate-300 p-2 text-base">
                <strong>Group A</strong>　{a.join(', ')}
                <br />
                <strong>Group B</strong>　{b.join(', ')}
            </p>
            {task === 'compare' ? (
                <p>
                    Compute the {mean ? 'difference in group means' : 'difference in success proportions'}, A minus B.
                    Explain the sign and size for the participating groups.
                </p>
            ) : (
                <>
                    <p>
                        The observed A − B is {value(data.difference)} {unit}. Under the claim that the method changes no
                        individual’s outcome, hold all outcomes fixed. Repeat the original balanced allocation 99 times and
                        recompute A − B.
                    </p>
                    <SimulatedFrequencies
                        label="Simulated A − B"
                        entries={data.reference.map(({difference, count}) => [value(difference), count])}
                    />
                    <p>
                        Use the prespecified tail: count differences {tail}, including ties. Estimate p = (extreme runs +
                        1)/100. At the {data.alphaPercent}% level, decide whether the difference is significant and justify
                        your decision.
                    </p>
                </>
            )}
            {answer && (
                <WorkedAnswer>
                    {task === 'compare' ? (
                        <>
                            <p>
                                Group A: {data.groupSums[0]}/{m} = {value(data.groupSums[0])}. Group B: {data.groupSums[1]}/
                                {m} = {value(data.groupSums[1])}. A − B = {value(data.groupSums[0])} −{' '}
                                {value(data.groupSums[1])} = {value(data.difference)}.
                            </p>
                            <p>
                                {data.difference === 0
                                    ? `The participating groups had the same ${mean ? 'mean score' : 'success proportion'}.`
                                    : `Group A’s ${mean ? 'mean score' : 'success rate'} was ${mean ? value(Math.abs(data.difference)) + ' points' : String((100 * Math.abs(data.difference)) / m) + ' percentage points'} ${data.difference > 0 ? 'higher' : 'lower'} than group B’s among these participants.`}
                            </p>
                        </>
                    ) : (
                        <>
                            <p>
                                {data.extreme} of the 99 reallocations were {tail}. With the observed allocation included, p
                                = ({data.extreme} + 1)/100 = {(data.extreme + 1) / 100}.
                            </p>
                            <p>
                                {data.significant
                                    ? 'This meets the p ≤ 0.05 criterion. The observed contrast is significant and gives evidence against the no-effect claim under the random assignment design.'
                                    : 'This exceeds 0.05. The observed contrast is not significant under this test. The data do not establish that the treatments have identical effects.'}
                            </p>
                        </>
                    )}
                </WorkedAnswer>
            )}
        </ExerciseCard>
    );
}
