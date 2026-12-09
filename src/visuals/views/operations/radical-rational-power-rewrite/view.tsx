import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {BaseValue, ExponentFraction, Power, Radical, RadicalPower, RationalPowerCard, powerBase, powerDomain} from '../rational-power-components.tsx';
import {withConfig} from '../../withConfig.tsx';
import {RadicalRationalPowerRewriteViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'radical-rational-power-rewrite';

export function RadicalRationalPowerRewrite({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {base, exponent, rewrite} = payload.problem.data;
    const symbol = powerBase(base);
    const domain = powerDomain(base);
    const power = <Power base={symbol} exponent={exponent} />;
    const combine = rewrite.kind === 'combine-rational-powers';
    const input = combine
        ? <mrow><Radical index={rewrite.radicalIndex}><BaseValue base={symbol} /></Radical><mo>×</mo>{power}</mrow>
        : power;
    return <RationalPowerCard>
        <h1 className="text-2xl font-semibold">Rewrite the expression</h1>
        <p>{combine
            ? 'Use exponent laws to write this product as one power. Show how the radical index enters the exponent calculation.'
            : 'Write this power as a radical. Identify the root index and show any reciprocal.'}</p>
        {domain && <p>{domain}</p>}
        <div className="text-center text-3xl"><math>{input}</math></div>
        {payload.isSolutionView && <div className="space-y-3 rounded border border-emerald-500 bg-white p-3 text-emerald-950">
            <div className="text-center text-2xl"><math>
                {input}<mo>=</mo>
                {combine ? <>
                    <Power base={symbol} exponent={{numerator: 1, denominator: rewrite.radicalIndex}} />
                    <mo>×</mo>{power}<mo>=</mo>
                    <msup><BaseValue base={symbol} /><mrow>
                        <ExponentFraction value={{numerator: 1, denominator: rewrite.radicalIndex}} />
                        <mo>+</mo><ExponentFraction value={exponent} />
                    </mrow></msup>
                    <mo>=</mo><Power base={symbol} exponent={rewrite.combined} />
                </> : <RadicalPower base={symbol} exponent={exponent} />}
            </math></div>
            <p>{combine
                ? 'Use the radical index as the denominator of its fractional exponent, then add the exponents of the common base.'
                : `The reduced denominator ${exponent.denominator} gives the root index.`}
                {!combine && exponent.numerator < 0 && ' Take the reciprocal because the exponent is negative.'}
                {domain && ` ${domain}`}</p>
        </div>}
    </RationalPowerCard>;
}

const ConfiguredView = withConfig(RadicalRationalPowerRewriteViewSchema, RadicalRationalPowerRewrite);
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
