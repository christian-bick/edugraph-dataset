import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {BinomialPower, Choose, ExpandedBinomial, validateBinomial} from '../binomial-expansion-display.tsx';
import {factorText, PolynomialCard} from '../polynomial-operation-display.tsx';
import {BinomialExpansionExecutionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'binomial-expansion-execution';
export function BinomialExpansionExecutionCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateBinomial(id, data);
    return <PolynomialCard title="Expand the binomial">
        <p>Use the binomial theorem to write every term in descending powers of <i>{data.first.symbol}</i>.</p>
        <p className="rounded-lg bg-slate-100 px-4 py-3 font-serif text-2xl"><BinomialPower data={data}/></p>
        {payload.isSolutionView && <section className="space-y-3 rounded-lg border border-emerald-500 bg-emerald-50 p-4 text-emerald-950">
            <table className="w-full border-collapse text-center text-base">
                <tbody>
                    <tr className="border-b border-emerald-300"><th className="py-1 text-left">Index <i>k</i></th>
                        {data.terms.map(term => <td key={term.index}>{term.index}</td>)}</tr>
                    <tr><th className="py-1 text-left">Pascal row {data.power}</th>
                        {data.terms.map(term => <td key={term.index}>{term.binomialCoefficient}</td>)}</tr>
                </tbody>
            </table>
            <p>At index <i>k</i>, the coefficient of <i>{data.first.symbol}</i><sup>{data.power}−k</sup><i>{data.second.symbol}</i><sup>k</sup> is
                {' '}<Choose n={data.power} k="k"/> · {factorText(data.first.coefficient)}<sup>{data.power}−k</sup>
                {' '}· {factorText(data.second.coefficient)}<sup>k</sup>.</p>
            <p className="font-serif text-2xl" data-role="expanded-binomial"><ExpandedBinomial data={data}/></p>
        </section>}
    </PolynomialCard>;
}
export const BinomialExpansionExecution = withConfig(BinomialExpansionExecutionViewSchema, BinomialExpansionExecutionCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<BinomialExpansionExecution payload={payload}/>);
};
