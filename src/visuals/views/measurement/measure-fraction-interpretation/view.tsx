import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRecord} from '../../../../types/problem-guards/values.ts';
import type {FractionalUnitWhole} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {type MeasureFractionInterpretationViewConfig, MeasureFractionInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'measure-fraction-interpretation';
const units = {
    metre: {abbreviation: 'm', subject: 'ribbon'},
    hour: {abbreviation: 'h', subject: 'practice'},
    litre: {abbreviation: 'L', subject: 'water'}
} as const satisfies Record<FractionalUnitWhole, {abbreviation: string; subject: string}>;

export function MeasureFractionInterpretationCore({payload}: {
    config: MeasureFractionInterpretationViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'unit', 'fraction']);
    if (data.kind !== 'fractional-unit-parts' || !Object.hasOwn(units, data.unit) || !isRecord(data.fraction)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one metre, hour or litre divided equally.');
    }
    const {abbreviation, subject} = units[data.unit];
    const {numerator, denominator} = data.fraction;
    if ((numerator !== 1 && numerator !== 3) || (denominator !== 2 && denominator !== 4) || numerator >= denominator) {
        throw new ViewValidationError(VIEW_ID, 'Expected the fraction and its component parts to agree with the whole unit.');
    }
    const label = `${numerator} over ${denominator} of one ${data.unit} of ${subject}`;
    return (
        <main className="w-[760px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <h1 className="flex items-center justify-center gap-3 text-2xl font-bold" aria-label={label}>
                <span aria-hidden="true" className="inline-grid text-center tabular-nums" data-role="given-fraction">
                    <span className="border-b-2 border-current px-1">{numerator}</span><span>{denominator}</span>
                </span>
                <span aria-hidden="true">{`of one ${data.unit} of ${subject}`}</span>
            </h1>
            <div className="mx-auto mt-5 max-w-lg">
                <div role="img" aria-label={`One ${data.unit} divided into ${denominator} equal parts${isSolutionView ? ` with ${numerator} selected` : ''}`}
                    className="flex overflow-hidden rounded-lg border-2 border-slate-700" data-role="partition">
                    {Array.from({length: denominator}, (_, index) => {
                        const selected = isSolutionView && index < numerator;
                        return <span key={index} data-selected={selected ? 'true' : undefined}
                            className={`flex h-16 flex-1 items-center justify-center border-slate-700 text-sm font-semibold [&+span]:border-l-2 ${selected ? 'bg-sky-200 text-sky-950' : 'bg-slate-50'}`}>
                            {isSolutionView ? `${denominator === 2 ? 'Half' : 'Quarter'} of 1 ${abbreviation}` : null}
                        </span>;
                    })}
                </div>
                <p className="mt-1 text-center text-sm font-semibold tabular-nums">{`Whole unit 1 ${abbreviation}`}</p>
            </div>
            {isSolutionView ? (
                <section className="mt-4 rounded-lg bg-emerald-50 p-4 leading-relaxed text-emerald-950" data-role="fraction-explanation">
                    <p>{`The denominator ${denominator} tells us to divide one ${data.unit} into ${denominator} equal parts.`}</p>
                    <p>{`The numerator ${numerator} tells us to take ${numerator} of those parts, as shown by the shading.`}</p>
                </section>
            ) : <p className="mt-4 text-center text-lg">Explain what the top and bottom numbers tell you about the equal parts of the whole.</p>}
        </main>
    );
}

export const MeasureFractionInterpretation = withConfig(MeasureFractionInterpretationViewSchema, MeasureFractionInterpretationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<MeasureFractionInterpretation payload={payload} />);
    };
}
