import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {BinomialPower, BinomialTerm, Choose, validateBinomial} from '../binomial-expansion-display.tsx';
import {PolynomialCard} from '../polynomial-operation-display.tsx';
import {BinomialExpansionInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'binomial-expansion-interpretation';
export function BinomialExpansionInterpretationCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateBinomial(id, data);
    const term = data.terms[1]!;
    return <PolynomialCard title="Read the binomial theorem">
        <p>Consider (<i>a</i> + <i>b</i>)<sup>n</sup> for <i>n</i> = 1, 2, 3, … and arbitrary numbers <i>a</i> and <i>b</i>.
            Its term with index <i>k</i> has this form.</p>
        <p className="rounded-lg bg-slate-100 px-4 py-2 font-serif text-2xl"><Choose n="n" k="k"/>
            <i>a</i><sup>n−k</sup><i>b</i><sup>k</sup></p>
        <p>For example, consider <span className="font-serif text-xl"><BinomialPower data={data}/></span>.</p>
        {payload.isSolutionView ? <section className="space-y-2 rounded-lg border border-emerald-500 bg-emerald-50 p-4 text-emerald-950">
            <p>For every positive integer <i>n</i>, the index runs from 0 to <i>n</i>. Choosing <i>b</i> from <i>k</i> of the
                {' '}<i>n</i> factors leaves <i>n − k</i> factors contributing <i>a</i>. The binomial coefficient counts those choices.</p>
            <p>At <i>k</i> = 0 the term is <i>a</i><sup>n</sup>. Each step lowers the exponent of <i>a</i> by one and raises the exponent
                of <i>b</i> by one, so the powers always sum to <i>n</i>. At <i>k</i> = <i>n</i> the term is <i>b</i><sup>n</sup>.
                Both end coefficients are 1.</p>
            <p>In the example, <i>k</i> = 1 means choosing the second term from one factor. There are <Choose n={data.power} k={1}/> = {term.binomialCoefficient} ways.
                Taking the first term {term.firstExponent} {term.firstExponent === 1 ? 'time' : 'times'} and the second term once gives
                {' '}<strong className="font-serif"><BinomialTerm data={data} index={1}/></strong>.</p>
        </section> : <p>Explain what the binomial coefficient counts and how the two exponents change with <i>k</i>.
            State the allowed values of <i>n</i> and <i>k</i>. Identify the first and last terms, then interpret <i>k</i> = 1 in the example.</p>}
    </PolynomialCard>;
}
export const BinomialExpansionInterpretation = withConfig(BinomialExpansionInterpretationViewSchema, BinomialExpansionInterpretationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<BinomialExpansionInterpretation payload={payload}/>);
};
