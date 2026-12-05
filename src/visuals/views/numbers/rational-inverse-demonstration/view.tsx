import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {RationalOppositeRelationProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {oppositeSumText} from '../opposite-cancellation.ts';
import {formatSignedRational, isRationalOppositeRelation} from '../signed-meaning-helpers.ts';
import {RationalInverseDemonstrationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'rational-inverse-demonstration';

function MotionArrow({from, to, y, color, label}: {
    from: number; to: number; y: number; color: string; label: string;
}) {
    const direction = Math.sign(to - from);
    const headBase = to - direction * 10;
    return <g data-role="inverse-motion">
        <line x1={from} x2={headBase} y1={y} y2={y} stroke={color} strokeWidth="3" />
        <polygon points={`${to},${y} ${headBase},${y - 5} ${headBase},${y + 5}`} fill={color} />
        <text x={(from + to) / 2} y={y - 9} textAnchor="middle" fill={color} fontSize="16" fontWeight="600">{label}</text>
    </g>;
}

function CancellationLine({data, showMotion}: {data: RationalOppositeRelationProblem; showMotion: boolean}) {
    const {axis, zeroFixedPoint, oppositePair: {positive, negative}} = data;
    const x = (tickIndex: number) => 38 + tickIndex * 584 / (axis.ticks.length - 1);
    const lineY = showMotion ? 112 : 38;
    const zeroX = x(zeroFixedPoint.tickIndex);
    const positiveX = x(positive.tickIndex);
    return <svg viewBox={`0 0 660 ${lineY + 34}`} className="mt-3 h-auto w-full"
        role="img" aria-label="Signed number line with the opposite pair and zero" data-role="inverse-number-line">
        <line x1="20" x2="638" y1={lineY} y2={lineY} stroke="#334155" strokeWidth="2" />
        <polygon points={`644,${lineY} 634,${lineY - 5} 634,${lineY + 5}`} fill="#334155" />
        {axis.ticks.map((value, index) => {
            const center = x(index);
            const marked = [negative.tickIndex, zeroFixedPoint.tickIndex, positive.tickIndex].includes(index);
            return <g key={index}>
                <line x1={center} x2={center} y1={lineY - 5} y2={lineY + 5} stroke="#334155" />
                {marked && <circle cx={center} cy={lineY} r="4" fill="#334155" />}
                <text x={center} y={lineY + 24} textAnchor="middle" fill="#334155" fontSize="15"
                    fontWeight={marked ? '700' : '400'}>{formatSignedRational(value, true)}</text>
            </g>;
        })}
        {showMotion && <>
            <line x1={zeroX} x2={zeroX} y1="30" y2={lineY - 5} stroke="#94a3b8" strokeDasharray="4 3" />
            <line x1={positiveX} x2={positiveX} y1="30" y2={lineY - 5} stroke="#94a3b8" strokeDasharray="4 3" />
            <MotionArrow from={zeroX} to={positiveX} y={34} color="#3730a3" label={formatSignedRational(positive.value, true)} />
            <MotionArrow from={positiveX} to={zeroX} y={72} color="#047857" label={formatSignedRational(negative.value)} />
        </>}
    </svg>;
}

export function RationalInverseDemonstrationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'axis', 'original', 'opposite', 'doubleOpposite', 'zeroFixedPoint', 'oppositePair', 'unequalSignedPair']);
    if (!isRationalOppositeRelation(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected an exact opposite pair and a zero sum on a signed number line.');
    }
    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Why do opposites add to zero?</h1>
        <p className="mt-3 font-semibold tabular-nums">{oppositeSumText(data)}</p>
        <p className="mt-3">Use motion on the number line to explain the sum. Why does the same reasoning work for any rational number?</p>
        <CancellationLine data={data} showMotion={payload.isSolutionView} />
        {payload.isSolutionView && <section className="mt-3 space-y-2 rounded-lg border border-emerald-500 bg-white p-4"
            data-role="inverse-demonstration-proof">
            <p>Start at 0. Move {formatSignedRational(data.oppositePair.commonMagnitude)} units to the right, then move the same distance to the left. The two moves return you to 0.</p>
            <p>For any rational number <i>a</i>, its opposite <i>−a</i> reverses the first move. When <i>a</i> is 0, neither move changes the position.</p>
            <p className="font-semibold"><i>a</i> + (−<i>a</i>) = 0</p>
        </section>}
    </main>;
}

export const RationalInverseDemonstration = withConfig(RationalInverseDemonstrationViewSchema, RationalInverseDemonstrationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<RationalInverseDemonstration payload={payload} />);
        }
    };
}
