import type {HypothesisTestReport} from '../../../types/hypothesis-test-report.ts';
import {compareSignedRationals} from '../../../types/problem-guards/signed-rational.ts';
import type {SignedRational} from '../../../types/problems.ts';
import {exactNumericValue} from '../operations/numerical-power-expression-format.tsx';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

const experiments = {
    spinner: {
        setup: 'A spinner was adjusted. The tester checks whether the chance of landing on blue increased.',
        trials: 'spins', successes: 'blue results', effect: 'a higher chance of landing on blue'
    },
    'bonus-game': {
        setup: 'A game designer wants to check whether a new setting increases the chance of a bonus.',
        trials: 'plays', successes: 'bonuses', effect: 'a higher chance of a bonus'
    },
    'signal-light': {
        setup: 'A technician checks whether a new setting raises the chance that a signal light will trigger.',
        trials: 'attempts', successes: 'triggers', effect: 'a higher chance of triggering the light'
    }
} as const;

const formula = 'font-mono text-base tabular-nums';
const detailBox = 'space-y-2 rounded-lg bg-slate-100 p-3';
const exact = (value: SignedRational) => exactNumericValue(value);
const approximate = (value: SignedRational) => Number((value.numerator / value.denominator).toFixed(5)).toString();

function TestSetup({data}: {data: HypothesisTestReport}) {
    const {setup, trials, successes} = experiments[data.context];
    return <section className={detailBox}>
        <p>{setup} The test uses {data.trials} independent {trials} with the same success probability p.
            Let X count the {successes}.</p>
        <p className={formula} data-role="test-hypotheses">
            H<sub>0</sub>: p = {exact(data.nullRate)} <span className="mx-3">·</span> H<sub>1</sub>: p = {exact(data.alternativeRate)}
        </p>
        <p>Prespecified significance level <strong>α = {exact(data.level)}</strong>. Larger counts support H<sub>1</sub>.</p>
    </section>;
}

function UpperTailFormula({data, count, rate, result}: {data: HypothesisTestReport; count: number;
    rate: SignedRational; result: SignedRational}) {
    const failure = exact({numerator: rate.denominator - rate.numerator, denominator: rate.denominator});
    return <span className={formula}>
        P(X ≥ {count} | p = {exact(rate)}) = ∑<sub className="ml-0.5">k={count}…{data.trials}</sub>
        {' '}C({data.trials}, k) ({exact(rate)})<sup>k</sup> ({failure})<sup>{data.trials}−k</sup> = {exact(result)}
    </span>;
}

export function InterpretTestDecisionTask({data, solved}: {data: HypothesisTestReport; solved: boolean}) {
    const {successes, effect} = experiments[data.context];
    const rejects = compareSignedRationals(data.pValue, data.level) <= 0;
    return <ExerciseCard title="Interpret a test decision">
        <TestSetup data={data} />
        <p className={detailBox} data-role="test-reported-probability">
            The observed count is <strong>{data.observed} {successes}</strong>. The exact p-value is <strong>{exact(data.pValue)}</strong>
            {' '}(approximately {approximate(data.pValue)}).
        </p>
        <p>State which outcomes the p-value counts and which hypothesis it assumes. Compare the p-value with α,
            then explain the decision in this situation.</p>
        {solved && <WorkedAnswer>
            <p data-role="test-p-value-interpretation">If the baseline probability is {exact(data.nullRate)}, the p-value is
                the probability of observing {data.observed} or more {successes} in {data.trials} trials.</p>
            <p data-role="test-p-value-work"><UpperTailFormula data={data} count={data.observed} rate={data.nullRate} result={data.pValue} /></p>
            <p data-role="test-decision"><strong>{exact(data.pValue)} {rejects ? '≤' : '>'} {exact(data.level)}.</strong>
                {' '}{rejects ? <>Reject H<sub>0</sub>. The observed count gives evidence for {effect} at the stated level.</>
                    : <>Fail to reject H<sub>0</sub>. The observed count gives insufficient evidence for {effect} at the stated level.</>}</p>
            <p>The significance level controls the risk of a false rejection when the baseline rate is true.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function ExplainTestErrorsTask({data, solved}: {data: HypothesisTestReport; solved: boolean}) {
    const {successes, effect} = experiments[data.context];
    return <ExerciseCard title="Explain test errors and power">
        <TestSetup data={data} />
        <section className={detailBox} data-role="test-error-givens">
            <p>The decision rule rejects H<sub>0</sub> if <strong>X ≥ {data.rejectionAt}</strong>.</p>
            <p>Reported Type I error rate <strong>{exact(data.typeOne)}</strong>.
                Reported Type II error rate at the stated alternative <strong>{exact(data.typeTwo)}</strong>.</p>
        </section>
        <p>Describe each error in this situation and say which true success probability its rate assumes.
            Find the test's power at the stated alternative and explain what that probability measures.</p>
        {solved && <WorkedAnswer>
            <p data-role="type-one-error">A <strong>Type I error</strong> is a false rejection. If the true rate is {exact(data.nullRate)},
                at least {data.rejectionAt} {successes} would lead the test to report evidence of an increase.</p>
            <p data-role="type-one-probability"><UpperTailFormula data={data} count={data.rejectionAt} rate={data.nullRate} result={data.typeOne} /></p>
            <p>The actual false-rejection probability {exact(data.typeOne)} is at most the prespecified level {exact(data.level)}.</p>
            <p data-role="type-two-error">A <strong>Type II error</strong> is a missed increase. If the true rate is {exact(data.alternativeRate)},
                fewer than {data.rejectionAt} {successes} would leave the test with insufficient evidence of the increase.</p>
            <p className={formula} data-role="type-two-probability">P(X &lt; {data.rejectionAt} | p = {exact(data.alternativeRate)})
                {' '}= 1 − {exact(data.power)} = {exact(data.typeTwo)}</p>
            <p className={formula} data-role="test-power">Power = 1 − {exact(data.typeTwo)} = {exact(data.power)}
                {' '}= P(X ≥ {data.rejectionAt} | p = {exact(data.alternativeRate)})</p>
            <p><UpperTailFormula data={data} count={data.rejectionAt} rate={data.alternativeRate} result={data.power} /></p>
            <p>Power is the probability of detecting {effect} at this concrete alternative rate, {exact(data.alternativeRate)}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
