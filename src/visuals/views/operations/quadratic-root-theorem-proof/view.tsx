import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {Polynomial, PolynomialCard, signedInteger} from '../polynomial-operation-display.tsx';
import {Answer, discriminantWork, Given, type QuadraticProps, validateQuadratic} from '../quadratic-display.tsx';
import {QuadraticRootTheoremProofViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'quadratic-root-theorem-proof';

export function QuadraticRootTheoremProofTask({data, answer}: QuadraticProps) {
    validateQuadratic(id, data);
    const {general, symbol: x} = data;
    const [a, b, c] = general.coefficients;
    const w = general.squareRootSymbol;
    const binomial = '2' + a + x + ' + ' + b;
    return <PolynomialCard title="Prove the quadratic case">
        <Given>P({x}) = {a}{x}² + {b}{x} + {c}, &nbsp; {a}, {b}, {c} ∈ ℂ, &nbsp; {a} ≠ 0.</Given>
        <p>Prove in words and equations that every such polynomial factors over ℂ into two linear factors.
            Explain what happens when the two roots coincide.</p>
        <p>Use your multiplicity criterion to decide whether Q({x}) = <Polynomial values={[data.c, data.b, data.a]} symbol={x}/>
            {' '}has a repeated factor.</p>
        {answer && <Answer>
            <p>Set Δ = {b}² − 4{a}{c}. Every complex number has a complex square root, so choose {w} ∈ ℂ with {w}² = Δ.</p>
            <p>Completing the square gives the following identity for every {x}.</p>
            <p className="font-serif text-xl">4{a}P({x}) = ({binomial})² − {w}²
                {' = '}({binomial} − {w})({binomial} + {w}).</p>
            <p>Because {a} ≠ 0, define α = (−{b} + {w})/(2{a}) and β = (−{b} − {w})/(2{a}).
                Dividing the identity by 4{a} gives</p>
            <p className="font-serif text-xl">P({x}) = {a}({x} − α)({x} − β).</p>
            <p>If Δ ≠ 0 then {w} ≠ 0, so α and β are distinct and each has multiplicity {general.multiplicities.nonzeroDiscriminant}.
                If Δ = 0 then {w} = 0, so α = β and P({x}) = {a}({x} − α)².
                This root has multiplicity {general.multiplicities.zeroDiscriminant}. The factorization accounts for both roots in either case.</p>
            <p>For Q, Δ = {discriminantWork(data)} = {signedInteger(data.discriminant)}.
                {' '}{data.discriminant === 0 ? 'Its two linear factors coincide.' : 'Its two linear factors are distinct.'}</p>
        </Answer>}
    </PolynomialCard>;
}

const View = withConfig(QuadraticRootTheoremProofViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) =>
    <QuadraticRootTheoremProofTask data={payload.problem.data} answer={payload.isSolutionView}/>);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
