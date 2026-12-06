import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {IrrationalNumberlinePositioningViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'irrational-numberline-positioning';

function DecimalNumberLine({tickValues, places, bracketIndex, radical}: {
    tickValues: readonly number[];
    places: 1 | 2;
    bracketIndex?: number;
    radical?: number;
}) {
    // Equal-place values already arrive as equally spaced ticks. Only their screen positions are calculated here.
    const x = (tickIndex: number) => 38 + tickIndex * 552 / (tickValues.length - 1);
    const scaleName = places === 1 ? 'tenths' : 'hundredths';
    return <svg className="w-full rounded border border-slate-200 bg-white" viewBox="0 0 628 126" role="img"
        aria-label={'Number line in ' + scaleName} data-scale={scaleName}>
        <line x1="30" x2="599" y1="66" y2="66" stroke="#334155" strokeWidth="2" />
        <path d="M599 66l-8-5m8 5-8 5" stroke="#334155" />
        {bracketIndex !== undefined && <rect x={x(bracketIndex)} y="61" width={x(bracketIndex + 1) - x(bracketIndex)}
            height="10" fill="#6ee7b7" data-role="decimal-bracket" data-from-tick={bracketIndex} data-to-tick={bracketIndex + 1} />}
        {tickValues.map((value, index) => <g key={index} transform={'translate(' + x(index) + ' 0)'} data-tick-index={index}>
            <path d="M0 58V74" stroke="#334155" />
            <text y="97" textAnchor="middle" fontSize="16">{value.toFixed(places)}</text>
        </g>)}
        {radical !== undefined && bracketIndex !== undefined && <g fill="#047857" textAnchor="middle">
            <circle cx={x(bracketIndex + 0.5)} cy="66" r="5" data-role="irrational-marker" />
            <text x={x(bracketIndex + 0.5)} y="40" fontSize="18">√{radical}</text>
        </g>}
    </svg>;
}

export function IrrationalNumberlinePositioning({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    const solution = payload.isSolutionView;
    validateProblemData(VIEW_ID, data, ['root', 'tickValues', 'zoom']);
    if (data.kind !== 'irrational-location') throw new ViewValidationError(VIEW_ID, 'Expected rational bounds on a number line.');
    const {root, tickValues, zoom} = data;
    const hasBracket = (index: number, ticks: readonly number[]) =>
        Array.isArray(ticks) && ticks.length === 11 && Number.isInteger(index) && index >= 0 && index < ticks.length - 1;
    if (!hasBracket(zoom.tenthsIndex, tickValues) || !hasBracket(zoom.hundredthsIndex, zoom.tickValues)) {
        throw new ViewValidationError(VIEW_ID, 'Expected tenths and hundredths brackets between adjacent supplied ticks.');
    }
    const tenths = root.bounds[1]!;
    return <main className="w-[680px] max-w-[96vw] space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-5 text-lg">
        <h1 className="text-2xl font-semibold">Place √{root.radicand} on the number line</h1>
        <p>Use tenths and then hundredths to bound the number. Mark its approximate position.</p>
        <DecimalNumberLine tickValues={tickValues} places={1} bracketIndex={solution ? zoom.tenthsIndex : undefined} />
        {solution && <>
            <p className="font-semibold">Zoom into the interval from {tenths.lower.toFixed(1)} to {tenths.upper.toFixed(1)}.</p>
            <DecimalNumberLine tickValues={zoom.tickValues} places={2} bracketIndex={zoom.hundredthsIndex} radical={root.radicand} />
        </>}
        {solution && <div className="rounded border border-emerald-500 bg-white p-3 text-emerald-900">
            {root.bounds.slice(1).map(({lower,upper,places}) => <p key={places}>
                {lower.toFixed(places)}² &lt; {root.radicand} &lt; {upper.toFixed(places)}², so
                {' '}{lower.toFixed(places)} &lt; √{root.radicand} &lt; {upper.toFixed(places)}.
            </p>)}
        </div>}
    </main>;
}

const ConfiguredIrrationalNumberlinePositioning = withConfig(IrrationalNumberlinePositioningViewSchema, IrrationalNumberlinePositioning);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<ConfiguredIrrationalNumberlinePositioning payload={payload} />);
        }
    };
}
