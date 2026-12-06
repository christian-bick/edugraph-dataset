import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSignedDistributiveProductProblem} from '../../../../types/problem-guards/signed-distributive-products.ts';
import type {SignedDistributiveProductExample, SignedRational} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {formatSignedRational} from '../signed-meaning-helpers.ts';
import {SignedProductRuleDerivationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'signed-product-rule-derivation';
const numeral = (rational: SignedRational) => formatSignedRational(rational).replace('-', '−');

function ProductExample({example, title, isSolution}: {
    example: SignedDistributiveProductExample;
    title: string;
    isSolution: boolean;
}) {
    const a = numeral(example.first);
    const b = numeral(example.second);
    const oppositeA = `(${numeral(example.firstOpposite)})`;
    const oppositeB = `(${numeral(example.secondOpposite)})`;
    const positiveProduct = `${a} × ${b}`;
    const mixedProduct = `${oppositeA} × ${b}`;
    const doubleNegativeProduct = `${oppositeA} × ${oppositeB}`;
    const positiveValue = numeral(example.positiveProduct);
    const mixedValue = numeral(example.mixedProduct);
    const doubleNegativeValue = numeral(example.doubleNegativeProduct);

    return <section className="space-y-2 rounded-lg border border-slate-300 bg-white p-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p>Known product: <span className="font-mono">{`${positiveProduct} = ${positiveValue}`}</span></p>
        <div className="border-l-4 border-slate-300 pl-3">
            <h3 className="font-semibold">One negative factor</h3>
            <p className="font-mono" data-role="mixed-factored">{`(${a} + ${oppositeA}) × ${b} = 0`}</p>
            <p className="font-mono" data-role="mixed-expanded">{`${positiveProduct} + ${mixedProduct} = 0`}</p>
            <p className="flex flex-wrap gap-x-3 font-mono" data-role="mixed-derivation">
                <span>{`${positiveValue} + ${isSolution ? `(${mixedValue})` : 'm'} = 0`}</span>
                <span>{`so ${mixedProduct} = ${isSolution ? mixedValue : 'm = □'}`}</span>
            </p>
        </div>
        <div className="border-l-4 border-slate-300 pl-3">
            <h3 className="font-semibold">Two negative factors</h3>
            <p className="font-mono" data-role="double-factored">{`${oppositeA} × (${b} + ${oppositeB}) = 0`}</p>
            <p className="font-mono" data-role="double-expanded">{`${mixedProduct} + ${doubleNegativeProduct} = 0`}</p>
            <p className="flex flex-wrap gap-x-3 font-mono" data-role="double-derivation">
                <span>{`${isSolution ? `(${mixedValue}) + ${doubleNegativeValue}` : 'm + n'} = 0`}</span>
                <span>{`so ${doubleNegativeProduct} = ${isSolution ? doubleNegativeValue : 'n = □'}`}</span>
            </p>
        </div>
    </section>;
}

export function SignedProductRuleDerivationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'unitExample', 'rationalExample']);
    if (!isSignedDistributiveProductProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected a unit case and an exact nonintegral distributive product example.');
    }

    return <main className="w-[760px] max-w-[96vw] space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5 text-lg leading-snug text-slate-900">
        <h1 className="text-2xl font-semibold">Derive the signs of products</h1>
        {!payload.isSolutionView && <p>Explain why each factored product is zero. Use its expansion to find m and n in each example. What sign rules follow?</p>}
        <ProductExample example={data.unitExample} title="Example with 1" isSolution={payload.isSolutionView} />
        <ProductExample example={data.rationalExample} title="Example with fractions" isSolution={payload.isSolutionView} />
        {payload.isSolutionView && <p data-role="sign-rule" className="rounded-lg border border-emerald-500 bg-white p-3">
            Each factored product is zero because one factor is a number plus its opposite.
            {' '}For any positive rational factors, the first expanded sum is zero only when the one-negative product is the opposite of the positive product.
            {' '}The second sum is zero only when the two-negative product is the opposite of that negative product.
            {' '}One negative factor gives a negative product when the other factor is positive. Two negative factors give a positive product.
        </p>}
    </main>;
}

export const SignedProductRuleDerivationView = withConfig(SignedProductRuleDerivationViewSchema, SignedProductRuleDerivationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<SignedProductRuleDerivationView payload={payload} />);
        }
    };
}
