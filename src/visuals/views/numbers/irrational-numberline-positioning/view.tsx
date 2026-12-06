import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {IrrationalNumberlinePositioningViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'irrational-numberline-positioning';

export function IrrationalNumberlinePositioning({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    const solution = payload.isSolutionView;
    if (data.kind !== 'irrational-location') throw new ViewValidationError(VIEW_ID, 'Expected rational bounds on a number line.');
    const {root, tickValues} = data;
    const origin = tickValues[0]!;
    const position = (value: number) => 38 + (value - origin) * 552;
    const bracket = root.bounds[2]!;
    return <main className="w-[680px] max-w-[96vw] space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-5 text-lg">
        <h1 className="text-2xl font-semibold">Place √{root.radicand} on the number line</h1>
        <p>Use tenths and then hundredths to bound the number. Mark its approximate position.</p>
        <svg className="w-full rounded border border-slate-200 bg-white" viewBox="0 0 628 126" role="img" aria-label="Number line in tenths">
            <line x1="30" x2="599" y1="66" y2="66" stroke="#334155" strokeWidth="2" />
            <path d="M599 66l-8-5m8 5-8 5" stroke="#334155" />
            {tickValues.map(value => <g key={value} transform={'translate(' + position(value) + ' 0)'}>
                <path d="M0 58V74" stroke="#334155" />
                <text y="97" textAnchor="middle" fontSize="16">{value.toFixed(1)}</text>
            </g>)}
            {solution && <g fill="#047857" textAnchor="middle">
                <circle cx={position((bracket.lower + bracket.upper) / 2)} cy="66" r="6" />
                <text x={position((bracket.lower + bracket.upper) / 2)} y="40" fontSize="18">√{root.radicand}</text>
            </g>}
        </svg>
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
