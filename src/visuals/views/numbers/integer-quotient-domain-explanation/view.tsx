import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isIntegerQuotientRelationProblem} from '../../../../types/problem-guards/integer-quotient-relations.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {QuotientFraction, quotientValueText} from '../quotient-fraction.tsx';
import {IntegerQuotientDomainExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'integer-quotient-domain-explanation';

export function IntegerQuotientDomainExplanationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'relation', 'integer', 'noninteger', 'zeroDividend', 'zeroDivisor']);
    if (!isIntegerQuotientRelationProblem(data) || data.relation !== 'quotient-domain') {
        throw new ViewValidationError(VIEW_ID, 'Expected valid integer, noninteger, zero-dividend and zero-divisor cases.');
    }

    const examples = [
        {id: 'A', quotient: data.integer, value: quotientValueText(data.integer.value), category: 'Integer and rational',
            reason: 'The dividend is an integer multiple of the divisor.'},
        {id: 'B', quotient: data.noninteger, value: quotientValueText(data.noninteger.value), category: 'Rational but not an integer',
            reason: 'The divisor is nonzero and does not divide the dividend evenly.'},
        {id: 'C', quotient: data.zeroDividend, value: quotientValueText(data.zeroDividend.value), category: 'Integer and rational',
            reason: 'Zero times the nonzero divisor equals the dividend, 0.'},
        {id: 'D', quotient: data.zeroDivisor, value: 'Undefined', category: undefined,
            reason: 'No number times 0 equals the nonzero dividend.'}
    ];

    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Classify the quotients</h1>
        <p className="mt-4">For each ratio, explain whether the quotient is an integer, a rational number that is not an integer,
            or undefined. When does a ratio of two integers represent a rational number?</p>
        <table className="mt-4 w-full table-fixed rounded-lg border border-slate-300 bg-white text-left">
            <thead className="bg-slate-100 text-base">
                <tr>
                    <th scope="col" className="w-[24%] px-4 py-2">Ratio</th>
                    {payload.isSolutionView && <>
                        <th scope="col" className="w-[29%] px-4 py-2">Result</th>
                        <th scope="col" className="px-4 py-2">Reason</th>
                    </>}
                </tr>
            </thead>
            <tbody>{examples.map(({id, quotient, value, category, reason}) => <tr key={id} className="border-t border-slate-200">
                <td className="px-4 py-2.5 text-xl" data-role="integer-quotient-given">
                    <span className="mr-3 font-semibold">{id}.</span>
                    <QuotientFraction numerator={quotient.dividend} denominator={quotient.divisor} />
                </td>
                {payload.isSolutionView && <>
                    <td className="px-4 py-2.5" data-role="integer-quotient-result">
                        <span className="font-semibold">{value}</span>{category && <span className="block text-base">{category}</span>}
                    </td>
                    <td className="px-4 py-2.5 text-base">{reason}</td>
                </>}
            </tr>)}</tbody>
        </table>
        {payload.isSolutionView && <p className="mt-4 rounded-lg border border-emerald-500 bg-white p-3" data-role="integer-quotient-domain-rule">
            The ratio <i>p</i>/<i>q</i> represents a rational number whenever <i>p</i> and <i>q</i> are integers and <i>q</i> ≠ 0.
            If <i>q</i> = 0, the quotient is undefined.
        </p>}
    </main>;
}

export const IntegerQuotientDomainExplanation = withConfig(IntegerQuotientDomainExplanationViewSchema, IntegerQuotientDomainExplanationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<IntegerQuotientDomainExplanation payload={payload} />);
        }
    };
}
