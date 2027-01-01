import {useState} from 'react';
import type {PlaneCoordinatePair} from '../../../types/geometry-problems.ts';
import {isTheoremConstruction} from '../../../types/problem-guards/theorem-construction.ts';
import {type ConstructionTriangle, constructionTriangle, pointDistanceSquared,
    scaleConstruction, type TheoremConstructionProblem} from '../../../types/theorem-construction.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {formatPoint} from './plane-motion-rendering.tsx';

const names = ['A', 'B', 'C'] as const;
const width = 300;
const height = 220;
const unit = 13;
const plot = ([x, y]: PlaneCoordinatePair): [number, number] => [27 + x * unit, 186 - y * unit];

export function ConstructionDiagram({points, stage, right, prime, marks, compareAngles = false, angleAtB = false}: {
    points: ConstructionTriangle; stage: number; right: boolean; prime: boolean; marks: boolean; compareAngles?: boolean; angleAtB?: boolean;
}) {
    const [a, b, c] = points;
    const [ax, ay] = plot(a);
    const [bx, by] = plot(b);
    const [cx, cy] = plot(c);
    const stroke = prime ? '#047857' : '#1e40af';
    const [hx, hy] = right ? [ax, cy] : [(ax + cx) / 2, (ay + cy) / 2];
    const thetaRadius = 21;
    const hypotenuse = Math.hypot(cx - bx, cy - by);
    return <svg viewBox={`0 0 ${width} ${height}`} className="block h-auto w-full rounded-md border border-slate-300 bg-white"
        role="img" aria-label={prime ? 'Scaled image construction' : 'Triangle construction'}>
        {Array.from({length: 16}, (_, index) => {
            const x = 27 + unit * index, y = 186 - unit * index;
            return <path key={index} d={`M${x} 12V202 M12 ${y}H289`} stroke="#e2e8f0" strokeWidth=".8" />;
        })}
        {stage >= 1 && <line x1={ax} x2={bx} y1={ay} y2={by} stroke={stroke} strokeWidth="2.6" />}
        {stage >= 2 && <line x1={ax} x2={cx} y1={ay} y2={cy} stroke={stroke} strokeWidth="2.6" />}
        {stage >= 3 && <line x1={bx} x2={cx} y1={by} y2={cy} stroke={stroke} strokeWidth="2.6" />}
        {stage >= 2 && right && <path d={`M${ax + 10} ${ay} v-10 h-10`} stroke={stroke} strokeWidth="1.5" fill="none" />}
        {stage >= 3 && angleAtB && <g stroke="#9a3412" fill="#9a3412">
            <path d={`M${bx - thetaRadius} ${by} A${thetaRadius} ${thetaRadius} 0 0 1 ${bx + thetaRadius * (cx - bx) / hypotenuse} ${by + thetaRadius * (cy - by) / hypotenuse}`}
                fill="none" strokeWidth="1.7" />
            <text x={bx - thetaRadius - 10} y={by - 5} fontSize="12" stroke="none">θ</text>
        </g>}
        {stage >= 3 && compareAngles && points.map((point, index) => {
            const [x, y] = plot(point);
            const [u, v] = plot(points[(index + 1) % 3]!);
            const [p, q] = plot(points[(index + 2) % 3]!);
            const first = Math.hypot(u - x, v - y), second = Math.hypot(p - x, q - y);
            const sweep = (u - x) * (q - y) - (v - y) * (p - x) > 0 ? 1 : 0;
            const radius = Math.min(7 + index * 3, first / 3, second / 3);
            return <path key={names[index]}
                d={`M${x + radius * (u - x) / first} ${y + radius * (v - y) / first} A${radius} ${radius} 0 0 ${sweep} ${x + radius * (p - x) / second} ${y + radius * (q - y) / second}`}
                stroke={stroke} strokeWidth="1.5" fill="none" data-role="corresponding-angle" />;
        })}
        {marks && stage >= 2 && <>
            <path d={`M${bx - 4} ${by - 13} q7 13 0 26 M${cx - 9} ${cy + 5} q9 -8 19 -3`}
                stroke="#a16207" strokeWidth="1.6" fill="none" data-role="compass-marks" />
            <path d={`M${hx} ${hy} L${ax} ${ay} L${bx} ${by}`} fill="none" stroke="#64748b" strokeWidth=".8" />
        </>}
        {[a, b, c].slice(0, stage + 1).map((point, index) => {
            const [x, y] = plot(point);
            return <g key={names[index]}>
                <circle cx={x} cy={y} r="3" fill={stroke} />
                <text x={x + (index === 0 ? -8 : 8)} y={y + (index === 2 ? -7 : 16)}
                    textAnchor={index === 0 ? 'end' : 'start'} fill={stroke} fontSize="13" fontWeight="bold">{names[index]}{prime ? '′' : ''}</text>
            </g>;
        })}
    </svg>;
}

export function DigitalConstruction({data, angleAtB = false}: {data: TheoremConstructionProblem; angleAtB?: boolean}) {
    const [stage, setStage] = useState(0);
    const [amount, setAmount] = useState('');
    const [feedback, report] = useState('');
    const [constructed, setConstructed] = useState<ConstructionTriangle>([[0, 0], [1, 0], [0, 1]]);
    const py = data.theorem === 'pythagoras';
    const source = constructionTriangle(data);
    const next = () => {
        const entered = Number(amount);
        if (stage === 0 && (!(entered > 0) || entered > (py ? 12 : 2.5))) {
            report(py ? 'Enter a positive base length up to 12 cm.' : 'Enter a positive scale factor up to 2.5.');
            return;
        }
        if (stage === 1 && py && (!(entered > 0) || entered > 12)) {
            report('Enter a positive height up to 12 cm.');
            return;
        }
        if (stage === 0) {
            setConstructed(py ? [[0, 0], [entered, 0], [0, 1]] : scaleConstruction(source, entered));
        }
        if (stage === 1 && py) setConstructed([constructed[0], constructed[1], [0, entered]]);
        setStage(stage + 1);
        setAmount('');
        report('');
    };
    const parameterNeeded = stage === 0 || (stage === 1 && py);
    const steps = py ? ['Draw base segment', 'Construct perpendicular leg', 'Join the leg endpoints']
        : ['Scale the base from A', 'Plot the image on the second ray', 'Join the image vertices'];
    const checked = stage >= 3 && (py
        ? constructed[1][0] === data.legs[0] && constructed[2][1] === data.legs[1]
        : constructed[1][0] === source[1][0] * data.factor);
    return <div className="space-y-2">
        <ConstructionDiagram points={constructed} stage={stage} right={py} prime={!py} marks={false} angleAtB={angleAtB} />
        <div className="flex flex-wrap items-end gap-2">
            {stage < 3 && <>
                {parameterNeeded && <label className="text-sm font-semibold">
                    {py ? stage === 0 ? 'Base length (cm)' : 'Perpendicular length (cm)' : 'Scale factor'}
                    <input type="number" step="any" className="ml-1 w-20 rounded border border-slate-400 px-1" value={amount}
                        onChange={event => setAmount(event.target.value)} />
                </label>}
                <button type="button" className="rounded bg-blue-800 px-3 py-1 text-white" onClick={next}>{steps[stage]}</button>
            </>}
            <button type="button" className="rounded border border-slate-400 px-3 py-1"
                onClick={() => {setStage(0); setAmount(''); report('');}}>Reset</button>
        </div>
        {feedback && <p role="status">{feedback}</p>}
        {stage >= 3 && <p role="status">{checked ? 'The construction meets the given dimensions.' : 'Check the constructed lengths against the given constraints.'}</p>}
    </div>;
}

function PaperConstructionTools() {
    return <aside className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
        <svg width="116" height="42" viewBox="0 0 116 42" role="img" aria-label="Straightedge and compass">
            <rect x="3" y="18" width="69" height="12" rx="1" fill="#dbeafe" stroke="#1e40af" />
            <path d="M12 18v6 M22 18v4 M32 18v6 M42 18v4 M52 18v6 M62 18v4" fill="none" stroke="#1e40af" />
            <path d="M81 37 L94 9 L108 37 M86 26 H102 M94 4 V9" fill="none" stroke="#92400e" strokeWidth="2.3" />
            <circle cx="94" cy="9" r="3" fill="#fcd34d" stroke="#92400e" />
        </svg>
        <p className="text-sm font-semibold">Straightedge and compass</p>
    </aside>;
}

export function TheoremConstructionTask({data, viewId, theorem, digital, answer}: {
    data: TheoremConstructionProblem; viewId: string; theorem: TheoremConstructionProblem['theorem']; digital: boolean; answer: boolean;
}) {
    if (!isTheoremConstruction(data) || data.theorem !== theorem) {
        throw new ViewValidationError(viewId, 'Expected one exact set of constraints for this construction theorem.');
    }
    const py = data.theorem === 'pythagoras';
    const source = constructionTriangle(data);
    const result = py ? source : scaleConstruction(source, data.factor);
    const commands = py ? [
        `Draw the segment AB of length ${data.legs[0]} cm.`,
        `Draw a perpendicular at A and mark C on it ${data.legs[1]} cm from A.`,
        'Join B to C and retain the right-angle and length marks.'
    ] : [
        `Use A as the fixed center and mark B′ on ray AB at ${data.factor} times the original distance.`,
        `On ray AC, mark C′ at ${data.factor} times the original distance from A.`,
        'Join B′C′ and mark corresponding angles. The image of A stays at A.'
    ];
    const squared = (triangle: ConstructionTriangle) => [[0, 1], [1, 2], [0, 2]].map(([a, b]) =>
        pointDistanceSquared(triangle[a!]!, triangle[b!]!));
    const tools = digital ? 'Use the digital workspace and record its commands.' : 'Use a straightedge and compass and keep the construction marks.';
    return <ExerciseCard title={py ? 'Construct a segment using Pythagoras' : 'Construct a similar triangle'}>
        <p>{py ? `Construct segment BC with squared length ${data.targetSquared} cm², using perpendicular legs of ${data.legs[0]} cm and ${data.legs[1]} cm.`
            : `Construct an image of triangle ABC at scale factor ${data.factor}. Keep A fixed. A ${formatPoint(source[0])}, B ${formatPoint(source[1])} and C ${formatPoint(source[2])} are in centimetres.`}</p>
        <p>{tools} {py ? 'Use the Pythagorean theorem to check the squared length of BC.'
            : 'Use triangle similarity to check that corresponding sides have the stated scale factor and corresponding angles agree.'}</p>
        {!digital && !answer && <PaperConstructionTools />}
        <div className="grid gap-3 md:grid-cols-2">
            {!py && <ConstructionDiagram points={source} stage={3} right={false} prime={false} marks={false} compareAngles={answer} />}
            {answer ? <ConstructionDiagram points={result} stage={3} right={py} prime={!py} marks={!digital} compareAngles={!py} />
                : digital ? <DigitalConstruction data={data} />
                    : <ConstructionDiagram points={source} stage={0} right={py} prime={!py} marks={false} />}
        </div>
        {answer && <WorkedAnswer>
            <ol className="list-decimal space-y-1 pl-5">{commands.map(command => <li key={command}>{command}</li>)}</ol>
            {py ? <p>{data.legs[0]}² + {data.legs[1]}² = {data.targetSquared}, so BC = √{data.targetSquared} cm.</p>
                : <p>The squared side lengths change from {squared(source).join(', ')} to {squared(result).join(', ')} cm².
                    Each ratio of squared lengths is {data.factor ** 2}, giving the same side scale {data.factor} and equal corresponding angles.</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}
