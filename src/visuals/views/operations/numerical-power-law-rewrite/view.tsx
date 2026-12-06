import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {NumericalPowerLawRewriteViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'numerical-power-law-rewrite';

export function NumericalPowerLawRewrite({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    const solution = payload.isSolutionView;
    if (data.kind !== 'numerical-exponent-identity') throw new ViewValidationError(VIEW_ID, 'Expected a power identity.');
    const {base, first, second, combined, operation, numerator, denominator} = data;
    const power = (exponent: number) => <>{base}<sup>{exponent}</sup></>;
    const operand = operation === 'power'
        ? <span>({power(first)})<sup>{second}</sup></span>
        : <span>{power(first)} {operation === 'product' ? '×' : '÷'} {power(second)}</span>;
    const exponentWork = operation === 'power' ? ' × ' : operation === 'product' ? ' + ' : ' − ';
    const rightExponent = second < 0 ? `(${second})` : second;
    return <main className="w-[660px] max-w-[96vw] space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-5 text-lg">
        <h1 className="text-2xl font-semibold">Rewrite using one power</h1>
        <p>Use an exponent law, show the exponent arithmetic, and give the exact value.</p>
        <p className="text-3xl">{operand}</p>
        {solution && <div className="rounded border border-emerald-500 bg-white p-3 text-emerald-900">
            <p>{operand} = {base}<sup>({first}{exponentWork}{rightExponent})</sup> = {power(combined)}
                {' '}= {denominator === 1 ? numerator : numerator + '/' + denominator}</p>
            <p>The base is nonzero, so negative exponents and division by a power are defined.</p>
        </div>}
    </main>;
}

const ConfiguredNumericalPowerLawRewrite = withConfig(NumericalPowerLawRewriteViewSchema, NumericalPowerLawRewrite);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<ConfiguredNumericalPowerLawRewrite payload={payload} />);
        }
    };
}
