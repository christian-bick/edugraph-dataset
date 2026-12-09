import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {PolynomialFactor, PolynomialFormsProblem} from '../../../../types/polynomial-form-problems.ts';
import {factorCoefficients, isPolynomialFormsProblem} from '../../../../types/problem-guards/polynomial-forms.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {factorText, Polynomial, PolynomialCard, signedInteger} from '../polynomial-operation-display.tsx';
import {FactoredPolynomialZerosViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const viewId = 'factored-polynomial-zeros';
function Factor({factor, symbol}: {factor: PolynomialFactor; symbol: string}) {
    const bare = factor.kind === 'linear' && factor.root === 0;
    return <span>{!bare && '('}<Polynomial values={factorCoefficients(factor)} symbol={symbol}/>{!bare && ')'}
        {factor.multiplicity > 1 && <sup>{factor.multiplicity}</sup>}</span>;
}

function FactoredForm({data}: {data: PolynomialFormsProblem}) {
    const c = data.leadingCoefficient;
    return <p className="rounded-lg bg-slate-50 p-4 text-center font-serif text-3xl">
        <i>p</i>(<i>{data.symbol}</i>) = {c === -1 ? '−' : c === 1 ? '' : signedInteger(c)}
        {data.factors.map((factor, index) => <Factor key={index} symbol={data.symbol} factor={factor}/>)}
    </p>;
}

export function FactoredPolynomialZerosCore({payload}: {payload: ViewRenderPayload<typeof viewId>}) {
    const data = payload.problem.data;
    // An empty realZeros array certifies that the polynomial has no real zero.
    validateProblemData(viewId, data, ['symbol', 'domain', 'sourceForm', 'factors', 'coefficients', 'leadingCoefficient']);
    if (!isPolynomialFormsProblem(data)) throw new ViewValidationError(viewId, 'Expected valid factors, real zeros and matching expanded coefficients.');
    return <PolynomialCard title="Find the real zeros">
        <FactoredForm data={data}/>
        <p>Which real numbers <i>a</i> give a linear factor (<i>{data.symbol}</i> − <i>a</i>) of <i>p</i>?
            Use the factorization to give the set of distinct real zeros.</p>
        {payload.isSolutionView && <section className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <p>A real number <i>a</i> is a zero exactly when (<i>{data.symbol}</i> − <i>a</i>) divides <i>p</i>.
                Check where each factor vanishes.</p>
            <ul className="list-disc space-y-1 pl-5">{data.factors.map((factor, index) => <li key={index}>
                <span className="font-serif"><Polynomial symbol={data.symbol} values={factorCoefficients(factor)}/></span>
                {factor.kind === 'linear' ? <> = 0 gives <i>{data.symbol}</i> = {signedInteger(factor.root)}.
                    {factor.multiplicity > 1 && <> Its multiplicity is {factor.multiplicity}, so this zero appears once in the set.</>}</>
                    : <> has discriminant {factorText(factor.linear)}² − 4 · {factor.constant} = {signedInteger(factor.discriminant)} &lt; 0,
                        so this factor has no real zero.</>}
            </li>)}</ul>
            <p className="font-semibold" data-role="real-zeros">The set of real zeros is {data.realZeros.length
                ? '{' + data.realZeros.map(signedInteger).join(', ') + '}.' : '∅ (no real zeros).'}</p>
        </section>}
    </PolynomialCard>;
}

const View = withConfig(FactoredPolynomialZerosViewSchema, FactoredPolynomialZerosCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof viewId>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
