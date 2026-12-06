import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRationalDecimalExpansionProblem} from '../../../../types/problem-guards/rational-decimal-expansion.ts';
import type {DecimalFractionConversion, RationalDecimalTrace} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {RationalDecimalFraction, RationalDecimalNotation} from '../rational-decimal-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {RepeatingDecimalToFractionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'repeating-decimal-to-fraction';

function ConversionExample({trace, witness, solution}: {
    trace: RationalDecimalTrace;
    witness: DecimalFractionConversion;
    solution: boolean;
}) {
    const {multiplier, numeratorBeforeReduction, denominatorBeforeReduction} = witness;
    return <section className="space-y-2 rounded-lg border border-slate-300 bg-white p-3">
        <p className="text-xl"><i>x</i> = <RationalDecimalNotation trace={trace} /></p>
        {solution && <div className="space-y-2 rounded border border-emerald-500 bg-emerald-50 p-3 text-base text-emerald-950">
            {trace.end.kind === 'terminating'
                ? <p>Shift the digits left to obtain {multiplier}<i>x</i> = {numeratorBeforeReduction}.</p>
                : <>
                    <p>Multiplying by {multiplier} shifts by one full repeating block. When you subtract
                        <i> x</i>, the difference between the identical repeating tails is 0.</p>
                    <p>{multiplier}<i>x</i> − <i>x</i> = {denominatorBeforeReduction}<i>x</i> = {numeratorBeforeReduction}</p>
                </>}
            <p className="flex items-center gap-2 font-semibold"><i>x</i> =
                <span className="inline-flex flex-col items-center leading-tight">
                    <span className="border-b border-current px-1">{numeratorBeforeReduction}</span><span>{denominatorBeforeReduction}</span>
                </span> = <RationalDecimalFraction trace={trace} />
            </p>
            <p>Reduced quotient: {trace.fraction.numerator} ÷ {trace.fraction.denominator}</p>
        </div>}
    </section>;
}

export function RepeatingDecimalToFraction({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'base', 'terminating', 'recurring', 'conversion']);
    if (!isRationalDecimalExpansionProblem(data) || !data.conversion) {
        throw new ViewValidationError(VIEW_ID, 'Expected terminating and recurring expansions with exact shift evidence.');
    }
    return <main className="w-[720px] max-w-[96vw] space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Write each decimal as a fraction</h1>
        <p>Give each exact fraction in simplest form, as a quotient of two integers. The bar marks
            the digits that repeat. Use a power of ten to align the tails. Their difference is 0.</p>
        <div className="grid gap-3 sm:grid-cols-2">
            <ConversionExample trace={data.terminating} witness={data.conversion.terminating} solution={payload.isSolutionView} />
            <ConversionExample trace={data.recurring} witness={data.conversion.recurring} solution={payload.isSolutionView} />
        </div>
    </main>;
}

const ConfiguredRepeatingDecimalToFraction = withConfig(RepeatingDecimalToFractionViewSchema, RepeatingDecimalToFraction);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<ConfiguredRepeatingDecimalToFraction payload={payload} />);
        }
    };
}
