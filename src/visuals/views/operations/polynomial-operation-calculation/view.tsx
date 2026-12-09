import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {PolynomialOperationProblem} from '../../../../types/problems.ts';
import {withConfig} from '../../withConfig.tsx';
import {factorText, GivenOperation, operationSign, Polynomial, PolynomialCard, Power, signedInteger, validatePolynomial} from '../polynomial-operation-display.tsx';
import {PolynomialOperationCalculationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'polynomial-operation-calculation';
const titles = {sum: 'Add the polynomials', difference: 'Subtract the polynomials', product: 'Multiply the polynomials'};

function coefficientWork(data: PolynomialOperationProblem, degree: number) {
    if (data.operation !== 'product') {
        return `${signedInteger(data.left[degree] ?? 0)} ${operationSign[data.operation]} ${factorText(data.right[degree] ?? 0)}`;
    }
    // Enumerate the supplied factors of like powers. The result column uses the generated coefficient.
    const products = data.left.flatMap((a, i) => {
        const b = data.right[degree - i];
        return a !== 0 && b !== undefined && b !== 0 ? [`${factorText(a)} · ${factorText(b)}`] : [];
    });
    return products.length ? products.join(' + ') : '0';
}

export function PolynomialOperationCalculationCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validatePolynomial(id, data);
    const width = data.operation === 'product' ? data.result.length : Math.max(data.left.length, data.right.length);
    return <PolynomialCard title={titles[data.operation]}>
        <p>Write one polynomial in descending powers of <i>{data.symbol}</i>, valid for every real <i>{data.symbol}</i>.</p>
        <p className="rounded-lg bg-slate-100 px-4 py-3 font-serif text-2xl"><GivenOperation data={data}/></p>
        {payload.isSolutionView && <section className="space-y-3 rounded-lg border border-emerald-500 bg-emerald-50 p-4 text-emerald-950">
            <p>{data.operation === 'product' ? 'Distribute each term in the first factor over the second. Collect products with the same power.'
                : data.operation === 'difference' ? 'Subtract the second coefficient at every power. A missing power has coefficient 0.'
                : 'Add coefficients of like powers. A missing power has coefficient 0.'}</p>
            <table className="w-full border-collapse text-left text-base">
                <thead><tr className="border-b border-emerald-300"><th>Power</th><th>Coefficient calculation</th><th>Result</th></tr></thead>
                <tbody>{Array.from({length: width}, (_, index) => {
                    const degree = width - index - 1;
                    return <tr key={degree} className="border-b border-emerald-200">
                        <th className="py-1 font-normal"><Power symbol={data.symbol} degree={degree}/></th>
                        <td>{coefficientWork(data, degree)}</td><td>{signedInteger(data.result[degree] ?? 0)}</td>
                    </tr>;
                })}</tbody>
            </table>
            <p className="font-serif text-2xl" data-role="polynomial-result"><Polynomial values={data.result} symbol={data.symbol}/></p>
        </section>}
    </PolynomialCard>;
}
export const PolynomialOperationCalculation = withConfig(PolynomialOperationCalculationViewSchema, PolynomialOperationCalculationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<PolynomialOperationCalculation payload={payload}/>);
};
