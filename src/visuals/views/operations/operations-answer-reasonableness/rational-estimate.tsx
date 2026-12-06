import {compareSignedRationals} from '../../../../types/problem-guards/signed-rational.ts';
import type {ExactNumericCalculation, RationalProblemCalculationProblem} from '../../../../types/problems.ts';
import {ExactNumericExpression, exactNumericNotation} from '../numerical-power-expression-format.tsx';
import {rationalCalculationValueText as numeral} from '../rational-calculation-display.ts';

type EstimateData = Extract<RationalProblemCalculationProblem, {profile: 'estimate'}>;

function EstimateBound({caption, data}: {caption: string; data: ExactNumericCalculation}) {
    return <div className="rounded-lg border border-slate-300 bg-white p-3">
        <h2 className="font-semibold">{caption}</h2>
        <p className="mt-1 font-mono"><ExactNumericExpression node={data.expression} /> = {numeral(data.finalValue)} °C</p>
    </div>;
}

export function RationalEstimate({data, solved}: {data: EstimateData; solved: boolean}) {
    const {calculation, lower, upper, proposed} = data;
    const proposedText = exactNumericNotation(proposed.notation).replace('-', '−');
    const inBounds = compareSignedRationals(lower.finalValue, proposed.value) <= 0
        && compareSignedRationals(proposed.value, upper.finalValue) <= 0;
    return <main className="w-[760px] max-w-[96vw] space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Is the proposed temperature reasonable?</h1>
        <p>A temperature log combines the starting temperature and two changes.</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <section className="rounded-xl border border-slate-300 bg-white p-4">
                <h2 className="font-semibold">Original calculation in °C</h2>
                <p className="mt-1 font-mono" data-role="original-rational-estimate"><ExactNumericExpression node={calculation.expression} /></p>
            </section>
            <section className="rounded-xl border border-amber-300 bg-amber-50 p-4">
                <h2 className="font-semibold">Proposed answer</h2>
                <p className="mt-1 font-mono" data-role="rational-estimate-proposal">{proposedText} °C</p>
            </section>
        </div>
        {!solved && <p>Use tenths to bound the inputs. Carry the bounds through both steps and decide whether the proposed answer is reasonable.</p>}
        {solved && <section className="space-y-3" data-role="rational-estimate-work">
            <p>For a lower bound, use the lower tenths for the added values and the upper tenth for the amount subtracted. Reverse those choices for the upper bound.</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <EstimateBound caption="Lower bound" data={lower} />
                <EstimateBound caption="Upper bound" data={upper} />
            </div>
            <div className="space-y-1 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-900">
                <p data-role="rational-estimate-verdict"><strong>{inBounds ? 'Reasonable.' : 'Not reasonable.'}</strong>{' '}
                    {proposedText} °C is {inBounds ? 'inside' : 'outside'} the range from {numeral(lower.finalValue)} to {numeral(upper.finalValue)} °C.</p>
                <p data-role="rational-estimate-result">The exact temperature is <strong>{numeral(calculation.finalValue)} °C</strong>.</p>
            </div>
        </section>}
    </main>;
}
