import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isDenseArray} from '../../../../types/problem-guards/values.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {type NumbersPrimeFactorizationViewConfig, NumbersPrimeFactorizationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'numbers-prime-factorization';
const repetition = ['never', 'once', 'twice', 'three times', 'four times'];

export function NumbersPrimeFactorizationCore({payload}: {
    config: NumbersPrimeFactorizationViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'composite', 'factors']);
    const {composite, factors} = data;
    if (data.kind !== 'prime-factorization' || !isDenseArray(factors) || factors.length < 3 || factors.length > 4
        || !factors.every(factor => [2, 3, 5, 7].includes(factor)) || composite >= 100
        || factors.reduce((product, factor) => product * factor, 1) !== composite
        || new Set(factors).size === factors.length) {
        throw new ViewValidationError(VIEW_ID, 'Expected a composite with its exact prime factors, including multiplicity.');
    }
    const repeated = [...new Set(factors)].flatMap(factor => {
        const copies = factors.filter(candidate => candidate === factor).length;
        return copies > 1 ? [`${factor} appears ${repetition[copies]}`] : [];
    });

    return (
        <main className="w-[620px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <p className="text-xl font-semibold">Write {composite} as a product of prime numbers.</p>
            <p className="mt-2 text-lg">Record each factor every time it occurs. Multiply to check that you get {composite}.</p>
            {isSolutionView && (
                <section className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-950" aria-label="Verified prime factorization">
                    <p className="text-3xl font-bold tabular-nums" data-role="prime-product">{factors.join(' × ')} = {composite}</p>
                    <p className="mt-2 text-lg">Each factor is prime. In this product, {repeated.join(' and ')}.</p>
                </section>
            )}
        </main>
    );
}

const NumbersPrimeFactorization = withConfig(NumbersPrimeFactorizationViewSchema, NumbersPrimeFactorizationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<NumbersPrimeFactorization payload={payload} />);
    };
}
