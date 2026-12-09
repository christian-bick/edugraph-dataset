import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {MeasurementReportingLimitProblem, ReportingDecimal} from '../../../../types/measurement-reporting-problems.ts';
import {isMeasurementReportingLimit} from '../../../../types/problem-guards/measurement-reporting.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {MeasurementPrecisionChoiceViewSchema, type MeasurementPrecisionChoiceViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const viewId = 'measurement-precision-choice';

function decimal({coefficient, places}: ReportingDecimal) {
    const digits = String(coefficient).padStart(places + 1, '0');
    return places ? digits.slice(0, -places) + '.' + digits.slice(-places) : digits;
}

function Instrument({data}: {data: MeasurementReportingLimitProblem}) {
    const scale = data.unit === 'kg';
    return <svg viewBox="0 0 300 145" width="270" height="130" role="img"
        aria-label={scale ? 'Parcel on an electronic scale' : 'Digital thermometer with a metal probe'}>
        {scale ? <g>
            <path d="M92 21 H202 V56 H92 Z" fill="#caa37c" stroke="#7b573f" strokeWidth="2"/>
            <path d="M139 21 H154 V38 L147 35 L139 38 Z" fill="#ebd5b7"/>
            <path d="M66 54 H229 L240 64 H55 Z" fill="#a5b4bc" stroke="#415566" strokeWidth="2"/>
            <path d="M79 65 H216 L230 125 Q230 131 224 131 H70 Q65 131 66 125 Z" fill="#344b5c"/>
            <rect x="82" y="79" width="132" height="36" rx="4" fill="#deeee2" stroke="#182e3b" strokeWidth="3"/>
            <text x="146" y="104" textAnchor="middle" fill="#203c35" fontFamily="monospace" fontSize="23">{decimal(data.reading)} kg</text>
        </g> : <g>
            <path d="M95 84 L43 121 Q39 125 43 128 L100 94 Z" fill="#c0cbd0" stroke="#536579" strokeWidth="2"/>
            <path d="M89 54 Q89 42 103 42 H241 Q253 42 253 54 V91 Q253 103 241 103 H103 Q89 103 89 91 Z" fill="#176a70" stroke="#134f56" strokeWidth="2"/>
            <rect x="101" y="54" width="120" height="37" rx="4" fill="#dceace" stroke="#183d40" strokeWidth="2"/>
            <text x="161" y="79" textAnchor="middle" fill="#243d33" fontFamily="monospace" fontSize="22">{decimal(data.reading)} °C</text>
            <circle cx="238" cy="73" r="6" fill="#cde3d5"/>
        </g>}
    </svg>;
}

export function MeasurementPrecisionChoiceCore({data, source, answer, seed}: {
    data: MeasurementReportingLimitProblem; source: MeasurementPrecisionChoiceViewConfig['source']; answer: boolean; seed: number;
}) {
    validateProblemData(viewId, data, ['kind', 'unit', 'reading', 'uncertainty', 'report', 'candidates']);
    if (!isMeasurementReportingLimit(data)) throw new ViewValidationError(viewId, 'The reading, uncertainty and proposed decimal reports must agree.');
    if (source !== 'instrument' && source !== 'record') throw new ViewValidationError(viewId, 'An instrument or a measurement record is required.');

    const {unit, uncertainty, report, candidates} = data;
    const proposals = [candidates.finer, candidates.lower, candidates.coarser, candidates.upper];
    const offset = (seed >>> 0) % proposals.length;
    const ordered = [...proposals.slice(offset), ...proposals.slice(0, offset)];
    const unitName = unit === 'kg' ? 'mass' : 'temperature';
    const place = report.places === 1 ? 'tenths' : 'hundredths';
    const increment = report.places === 1 ? '0.1' : '0.01';

    return <article className="w-[660px] rounded-2xl bg-white p-6 font-sans text-slate-900">
        <h1 className="text-2xl font-semibold">Which {unitName} should go in the lab report?</h1>
        <div className="my-4 flex items-center gap-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
            {source === 'instrument' ? <Instrument data={data}/> : <div className="min-w-[155px] border-l-4 border-slate-400 pl-3">
                <p className="text-sm text-slate-600">Recorded {unitName}</p>
                <p className="text-2xl font-semibold tabular-nums">{decimal(data.reading)} {unit}</p>
            </div>}
            <div className="space-y-2 text-base leading-snug">
                <p>Instrument uncertainty <strong>±{decimal(uncertainty)} {unit}</strong>.</p>
                <p>The lab reports the value and its uncertainty to the same decimal place.</p>
            </div>
        </div>
        <p className="text-lg">{source === 'instrument' ? 'Read the instrument.' : 'Use the recorded reading.'} Judge the proposed values, then report the measurement with its uncertainty. Explain your choice of precision.</p>
        <div className="my-3 flex flex-wrap gap-2">{ordered.map(value =>
            <span key={decimal(value)} className="rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-lg">{decimal(value)} {unit}</span>
        )}</div>
        {answer && <div className="mt-4 space-y-2 rounded-xl border border-emerald-500 bg-emerald-50 p-4 text-emerald-900">
            <p className="text-xl font-semibold">({decimal(report)} ± {decimal(uncertainty)}) {unit}</p>
            <p>The uncertainty ends in the {place} place. Of the two values at that precision, {decimal(report)} {unit} is closer to the reading of {decimal(data.reading)} {unit}.</p>
            <p>The last reported digit represents {increment} {unit}. The instrument uncertainty is ±{decimal(uncertainty)} {unit}.</p>
        </div>}
    </article>;
}

const View = withConfig(MeasurementPrecisionChoiceViewSchema, ({payload, config}: {
    payload: ViewRenderPayload<'measurement-precision-choice'>; config: MeasurementPrecisionChoiceViewConfig;
}) => <MeasurementPrecisionChoiceCore data={payload.problem.data} source={config.source} answer={payload.isSolutionView} seed={payload.seed}/>);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'measurement-precision-choice'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
