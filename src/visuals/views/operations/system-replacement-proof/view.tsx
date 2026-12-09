import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {LinearEquationResidual} from '../../../../types/equation-system-transformation-problems.ts';
import {withConfig} from '../../withConfig.tsx';
import {PolynomialCard, factorText, signedInteger} from '../polynomial-operation-display.tsx';
import {SystemReplacementProofViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'system-replacement-proof';

function Residual({terms}: {terms: LinearEquationResidual}) {
    const parts = terms.map((coefficient, index) => ({coefficient, symbol: ['x', 'y', ''][index]}))
        .filter(term => term.coefficient !== 0);
    return parts.length === 0 ? <>0</> : <>{parts.map(({coefficient, symbol}, index) => (
        <span key={symbol}>{coefficient < 0 ? (index ? ' − ' : '−') : index ? ' + ' : ''}
            {Math.abs(coefficient) === 1 && symbol ? '' : Math.abs(coefficient)}<i>{symbol}</i></span>
    ))}</>;
}

export function SystemReplacementProof({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {retained, original, multiplier, replacement} = payload.problem.data;
    const k = factorText(multiplier);
    return <PolynomialCard title="Prove that the two systems have the same solutions">
        <p>Let <i>E</i><sub>1</sub> and <i>E</i><sub>2</sub> denote the left sides of these equations.</p>
        <div className="grid gap-3 md:grid-cols-2">
            <section className="space-y-2 rounded border border-slate-200 p-3">
                <h2 className="font-semibold">Original system</h2>
                <p><i>E</i><sub>1</sub> = <Residual terms={retained} /> = 0</p>
                <p><i>E</i><sub>2</sub> = <Residual terms={original} /> = 0</p>
            </section>
            <section className="space-y-2 rounded border border-slate-200 p-3">
                <h2 className="font-semibold">Replace the second equation</h2>
                <p><i>E</i><sub>1</sub> = <Residual terms={retained} /> = 0</p>
                <p><i>E</i><sub>2</sub> + {k}<i>E</i><sub>1</sub> = <Residual terms={replacement} /> = 0</p>
            </section>
        </div>
        <p>Use an arbitrary pair (<i>x</i>, <i>y</i>). Show that satisfying either system implies satisfying the other.</p>
        {payload.isSolutionView && <div className="space-y-3 rounded border border-emerald-500 p-3">
            <p><strong>Original → replacement.</strong> If <i>E</i><sub>1</sub> = 0 and <i>E</i><sub>2</sub> = 0,
                then <i>E</i><sub>2</sub> + {k}<i>E</i><sub>1</sub> = 0 + {k} · 0 = 0.</p>
            <p><strong>Replacement → original.</strong> If <i>E</i><sub>1</sub> = 0 and
                <i>E</i><sub>2</sub> + {k}<i>E</i><sub>1</sub> = 0, subtract {signedInteger(multiplier)} times the first equation.
                This gives <i>E</i><sub>2</sub> = (<i>E</i><sub>2</sub> + {k}<i>E</i><sub>1</sub>) − {k}<i>E</i><sub>1</sub> = 0.</p>
            <p>Both implications hold for every pair, so the solution sets are equal.</p>
        </div>}
    </PolynomialCard>;
}

const ConfiguredView = withConfig(SystemReplacementProofViewSchema, SystemReplacementProof);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<ConfiguredView payload={payload} />);
        }
    };
}
