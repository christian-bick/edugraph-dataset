import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {factorText, GivenOperation, PolynomialCard, signedInteger, validatePolynomial} from '../polynomial-operation-display.tsx';
import {PolynomialClosureExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'polynomial-closure-explanation';

function SumSign({upper, lower}: {upper?: string; lower: string}) {
    return <span className="mx-1 inline-flex flex-col items-center align-middle leading-none">
        {upper && <span className="text-xs">{upper}</span>}<span className="text-2xl">∑</span><span className="text-xs">{lower}</span>
    </span>;
}

export function PolynomialClosureExplanationCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validatePolynomial(id, data);
    const [a, b] = data.integerExamples;
    const {symbol, integerResults} = data;
    const solution = payload.isSolutionView;
    return <PolynomialCard title="Which operations keep a polynomial in the same system?">
        <p>Compare the integers <i>{signedInteger(a)}</i> and <i>{signedInteger(b)}</i> with two arbitrary finite polynomials
            with integer coefficients. Let <i>m</i> and <i>n</i> be nonnegative integers.</p>
        <div className="flex flex-wrap gap-x-8 gap-y-2 rounded-lg bg-slate-100 px-4 py-2 font-serif text-xl">
            <span>P({symbol}) = <SumSign lower="i = 0" upper="m"/>a<sub>i</sub>{symbol}<sup>i</sup></span>
            <span>Q({symbol}) = <SumSign lower="j = 0" upper="n"/>b<sub>j</sub>{symbol}<sup>j</sup></span>
        </div>
        <p>One polynomial example is <span className="font-serif"><GivenOperation data={data} showResult={solution}/></span>.</p>
        {solution ? <section className="space-y-2 rounded-lg border border-emerald-500 bg-emerald-50 p-4 text-emerald-950">
            <p><strong>Integers.</strong> {signedInteger(a)} + {factorText(b)} = {signedInteger(integerResults.sum)}, {' '}
                {signedInteger(a)} − {factorText(b)} = {signedInteger(integerResults.difference)}, and {' '}
                {factorText(a)} · {factorText(b)} = {signedInteger(integerResults.product)}. Each result is an integer.</p>
            <p><strong>Sum and difference.</strong> Take coefficients of absent powers to be 0. The coefficient of {symbol}<sup>k</sup> is
                {' '}a<sub>k</sub> + b<sub>k</sub> in P + Q and a<sub>k</sub> − b<sub>k</sub> in P − Q.
                Integers are closed under addition and subtraction. Only powers from 0 to max(<i>m</i>, <i>n</i>) can occur.</p>
            <p><strong>Product.</strong> Multiplying terms gives (a<sub>i</sub>b<sub>j</sub>){symbol}<sup>i+j</sup>.
                For each <i>k</i>, the coefficient of {symbol}<sup>k</sup> is <SumSign lower="i + j = k"/>a<sub>i</sub>b<sub>j</sub>,
                over 0 ≤ i ≤ m and 0 ≤ j ≤ n. This finite sum of integer products is an integer.
                All exponents are nonnegative integers at most m + n.</p>
            <p>All three results are finite polynomials with integer coefficients. Complete cancellation gives the zero polynomial.</p>
        </section> : <p>For the two integers, consider their sum, difference and product. For P and Q, explain why these same
            three operations always give another polynomial with integer coefficients. Account for the coefficients and exponents.</p>}
    </PolynomialCard>;
}
export const PolynomialClosureExplanation = withConfig(PolynomialClosureExplanationViewSchema, PolynomialClosureExplanationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<PolynomialClosureExplanation payload={payload}/>);
};
