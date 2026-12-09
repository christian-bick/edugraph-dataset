import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {RealNumberOperationProofProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {QuotientFraction} from '../quotient-fraction.tsx';
import {NumberOperationResultProofViewSchema, type NumberOperationResultProofViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const viewId = 'number-operation-result-proof';
type Closure = Extract<RealNumberOperationProofProblem, {kind: 'rational-closure'}>;
type Mixed = Extract<RealNumberOperationProofProblem, {kind: 'mixed-rationality'}>;

function validateSymbols(symbols: readonly unknown[]) {
    if (symbols.some(symbol => typeof symbol !== 'string' || !symbol.trim()) || new Set(symbols).size !== symbols.length) {
        throw new ViewValidationError(viewId, 'Each role needs a distinct symbol.');
    }
}

function RationalClosure({data, solution}: {data: Closure; solution: boolean}) {
    validateProblemData(viewId, data, ['numerators', 'denominators']);
    if (!Array.isArray(data.numerators) || !Array.isArray(data.denominators)
        || data.numerators.length !== 2 || data.denominators.length !== 2) {
        throw new ViewValidationError(viewId, 'Expected two integer quotients.');
    }
    validateSymbols([...data.numerators, ...data.denominators]);
    const [a, c] = data.numerators;
    const [b, d] = data.denominators;
    const sum = data.operation === 'sum';
    const numerator = sum ? `${a}·${d} + ${b}·${c}` : `${a}·${c}`;
    const denominator = `${b}·${d}`;
    return <>
        <p>Let <i>{a}, {b}, {c}, {d}</i> be arbitrary integers with <i>{b} ≠ 0</i> and <i>{d} ≠ 0</i>.</p>
        <div className="flex items-center gap-3 text-2xl">
            <QuotientFraction numerator={a} denominator={b} />
            <span>{sum ? '+' : '·'}</span>
            <QuotientFraction numerator={c} denominator={d} />
            {solution && <><span>=</span><QuotientFraction numerator={numerator} denominator={denominator}/></>}
        </div>
        {solution
            ? <div className="space-y-2 rounded-lg border border-emerald-500 bg-emerald-50 p-4 text-emerald-950">
                <p>{sum
                    ? <>The numerator {numerator} is an integer because products and sums of integers are integers.</>
                    : <>The product {numerator} is an integer. If either numerator is zero, this product is the integer 0.</>}</p>
                <p>The denominator {denominator} is a product of two nonzero integers, so it is a nonzero integer.
                    The {data.operation} is therefore a ratio of integers with a nonzero denominator, which makes it rational.</p>
            </div>
            : <p>Starting from these fractions, give a direct proof in words.
                {sum ? '' : ' Include the case when a numerator is zero.'}</p>}
    </>;
}

function MixedRationality({data, solution}: {data: Mixed; solution: boolean}) {
    validateProblemData(viewId, data, ['rational', 'irrational', 'result', 'rationalDomain']);
    const {rational, irrational, result, operation} = data;
    validateSymbols([rational, irrational, result]);
    const sum = operation === 'sum';
    const nonzero = data.rationalDomain === 'nonzero-rational';
    if (data.rationalDomain !== (sum ? 'rational' : 'nonzero-rational')) {
        throw new ViewValidationError(viewId, 'The rational operand domain must match the operation.');
    }
    return <>
        <p>Let <i>{rational}</i> be any {nonzero ? 'nonzero rational' : 'rational'} number and <i>{irrational}</i> any irrational number.</p>
        <p className="font-serif text-2xl">{result} = {rational} {sum ? '+' : '·'} {irrational}</p>
        {solution
            ? <div className="space-y-2 rounded-lg border border-emerald-500 bg-emerald-50 p-4 text-emerald-950">
                <p>Suppose the {operation} {result} is rational.</p>
                {sum
                    ? <p>Then {irrational} = {result} − {rational} is rational because the difference of two rational numbers is rational.</p>
                    : <p>Since {rational} ≠ 0, we can divide to obtain {irrational} = {result}/{rational}.
                        Dividing a rational number by a nonzero rational number gives a rational number.</p>}
                <p>This contradicts the hypothesis that {irrational} is irrational. Therefore {result} is irrational.</p>
                {nonzero && <p>If {rational} = 0, the product is 0, which is rational.</p>}
            </div>
            : <p>Write a proof by assuming {result} is rational. Explain how this leads to a contradiction.
                {nonzero ? ` Explain why ${rational} ≠ 0 is necessary.` : ''}</p>}
    </>;
}

export function NumberOperationResultProofCore({payload, config}: {
    payload: ViewRenderPayload<typeof viewId>; config: NumberOperationResultProofViewConfig;
}) {
    const {data} = payload.problem;
    validateProblemData(viewId, data, ['kind', 'operation']);
    if (data.operation !== 'sum' && data.operation !== 'product') throw new ViewValidationError(viewId, 'Unknown operation.');
    const solution = payload.isSolutionView;
    let proof;
    if (data.kind === 'rational-closure' && config.method === 'direct') proof = <RationalClosure data={data} solution={solution}/>;
    else if (data.kind === 'mixed-rationality' && config.method === 'contradiction') proof = <MixedRationality data={data} solution={solution}/>;
    else throw new ViewValidationError(viewId, 'The proof method must match the operand classes.');
    return <main className="w-[660px] max-w-[96vw] space-y-4 rounded-xl border border-slate-200 bg-white p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Prove the {data.operation} is {data.kind === 'rational-closure' ? 'rational' : 'irrational'}</h1>
        {proof}
    </main>;
}

export const NumberOperationResultProof = withConfig(NumberOperationResultProofViewSchema, NumberOperationResultProofCore);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof viewId>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<NumberOperationResultProof payload={payload}/>);
};
