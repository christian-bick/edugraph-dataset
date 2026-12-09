import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {BaseValue, ExponentFraction, Power, RadicalPower, RationalPowerCard, powerBase, powerDomain} from '../rational-power-components.tsx';
import {withConfig} from '../../withConfig.tsx';
import {RationalExponentDefinitionExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'rational-exponent-definition-explanation';

export function RationalExponentDefinitionExplanation({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {base, exponent} = payload.problem.data;
    const symbol = powerBase(base);
    const domain = powerDomain(base);
    const negative = base.kind === 'number' ? base.value < 0 : base.domain === 'negative';
    const permitsZero = base.kind === 'number' ? base.value === 0 : base.domain === 'nonnegative';
    const {numerator, denominator} = exponent;
    const powerOfPower = <msup>
        <mrow><mo>(</mo><Power base={symbol} exponent={exponent} /><mo>)</mo></mrow>
        <mn>{denominator}</mn>
    </msup>;
    return <RationalPowerCard>
        <h1 className="text-2xl font-semibold">Why does a fractional power give a root?</h1>
        {domain && <p>{domain}</p>}
        <p>Explain in words why the power must equal the radical shown. Use the power-of-a-power law
            to simplify <math>{powerOfPower}</math> in your reasoning.</p>
        <div className="text-center text-3xl"><math>
            <Power base={symbol} exponent={exponent} /><mo>=</mo>
            <RadicalPower base={symbol} exponent={exponent} />
        </math></div>
        {payload.isSolutionView && <div className="space-y-3 rounded border border-emerald-500 bg-white p-3 text-emerald-950">
            <p>Raising the fractional power to the integer exponent {denominator} multiplies its exponent by {denominator}.</p>
            <div className="text-center text-2xl"><math>
                {powerOfPower}
                <mo>=</mo>
                <msup><BaseValue base={symbol} /><mrow><ExponentFraction value={exponent} /><mo>×</mo><mn>{denominator}</mn></mrow></msup>
                <mo>=</mo><msup><BaseValue base={symbol} /><mn>{numerator}</mn></msup>
            </math></div>
            <p>{negative
                ? 'The index is odd, so exactly one real root has that integer power.'
                : 'A power of a positive base is itself positive, since the power-of-a-power law writes it as a square using half the exponent. Exactly one positive root has that integer power.'}
                {' '}That root determines the value.
                {permitsZero && ' At zero the only real root is zero.'}
                {numerator < 0 && ' The negative exponent makes it a reciprocal.'}</p>
        </div>}
    </RationalPowerCard>;
}

const ConfiguredView = withConfig(RationalExponentDefinitionExplanationViewSchema, RationalExponentDefinitionExplanation);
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
