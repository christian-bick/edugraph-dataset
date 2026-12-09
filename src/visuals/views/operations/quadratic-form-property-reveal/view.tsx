import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {SignedRational} from '../../../../types/problems.ts';
import {withConfig} from '../../withConfig.tsx';
import {Polynomial, PolynomialCard} from '../polynomial-operation-display.tsx';
import {Answer, factoredPolynomial, Given, leading, linearFactor, normalizedLeft, type QuadraticProps,
    rationalRoots, rootEntries, scalar, squared, validateQuadratic} from '../quadratic-display.tsx';
import {QuadraticFormPropertyRevealViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const viewId = 'quadratic-form-property-reveal';
const constant = (r: SignedRational) => r.numerator === 0 ? ''
    : (r.numerator < 0 ? ' − ' : ' + ') + scalar(r, r.numerator < 0 ? -1 : 1);

function ProductProperty({data}: Pick<QuadraticProps, 'data'>) {
    const factors = rationalRoots(data);
    const distinct = data.roots.kind === 'double-real' ? [factors[0]] : factors;
    return <><p className="font-serif text-xl">f({data.symbol}) = {factoredPolynomial(data)}.</p>
        <p>A product is zero when one of its factors is zero.</p>
        {distinct.map((root, index) => <p key={index} className="font-serif text-xl">
            {linearFactor(data.symbol, root)} = 0 gives {data.symbol} = {scalar(root)}.</p>)}
        <p>The real zero set is {'{' + rootEntries(data).join(', ') + '}'}.
            {data.roots.kind === 'double-real' && ' The repeated factor gives one distinct zero.'}</p></>;
}

function VertexProperty({data}: Pick<QuadraticProps, 'data'>) {
    const {a, c, symbol, square} = data, power = squared(symbol, square.h);
    const outside = leading(a), suffix = constant({numerator: c, denominator: 1});
    return <><p>Group the quadratic and linear terms, then complete their square.</p>
        <div className="space-y-1 font-serif text-xl">
            <p>f({symbol}) = {outside}[{normalizedLeft(data)}]{suffix}</p>
            <p>f({symbol}) = {outside}[{power} − {scalar(square.addedSquare)}]{suffix}</p>
            <p>f({symbol}) = {outside}{power}{constant(square.k)}.</p>
        </div>
        <p>The square is nonnegative and equals zero at {symbol} = {scalar(square.h)}.
            Because its coefficient is {a > 0 ? 'positive' : 'negative'}, the {a > 0 ? 'minimum' : 'maximum'} output is {scalar(square.k)}
            {' '}at input {scalar(square.h)}.</p></>;
}

export function QuadraticFormPropertyRevealCore({data, answer}: QuadraticProps) {
    validateQuadratic(viewId, data);
    // Either identity projects the complete specialization. An equation without a specified
    // second form can expose its rational roots when present, or its real vertex otherwise.
    const product = data.functionIdentity ? data.functionIdentity.right === 'linear-product'
        : data.roots.kind === 'double-real' || data.roots.rationalValues !== null;
    return <PolynomialCard title="Rewrite the quadratic to reveal a property">
        <Given>f({data.symbol}) = <Polynomial values={[data.c, data.b, data.a]} symbol={data.symbol}/></Given>
        <p>Let <i>{data.symbol}</i> range over all real numbers. {product
            ? 'Factor the expression and explain how its factors reveal every zero.'
            : 'Complete the square. Use the new form to identify the maximum or minimum output and where it occurs.'}</p>
        {answer && <Answer>{product ? <ProductProperty data={data}/> : <VertexProperty data={data}/>}</Answer>}
    </PolynomialCard>;
}
const View = withConfig(QuadraticFormPropertyRevealViewSchema, ({payload}: {payload: ViewRenderPayload<typeof viewId>}) =>
    <QuadraticFormPropertyRevealCore data={payload.problem.data} answer={payload.isSolutionView}/>);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof viewId>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
