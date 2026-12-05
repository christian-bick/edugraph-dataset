import type {ConstrainedDrawingPoint, ConstrainedFigureDrawingProblem as Problem} from '../../../types/problems.ts';
import {pointOnAngleCircle} from '../geometry/helpers.ts';
import {getRulerTicks} from '../measure/ruler-scale.ts';

type Presentation = 'freehand' | 'digital' | 'physical-tools';
type Point = Pick<ConstrainedDrawingPoint, 'x' | 'y'>;
const ink = '#047857';
const toolInk = '#1d4ed8';
const formNames = {triangle: 'triangle', 'right-trapezoid': 'right trapezoid', circle: 'circle'} as const;

function Ruler({origin, scale, length, guide = 0}: {origin: Point; scale: number; length: number; guide?: number}) {
    const ticks = getRulerTicks(length, 0, scale).filter(tick => tick.value !== undefined);
    return <g transform={`translate(${origin.x} ${origin.y})`} data-role="construction-ruler">
        <rect x="-7" y="0" width={length * scale + 14} height="26" rx="3" fill="#dbeafe" stroke={toolInk} />
        {guide > 0 && [0, length * scale].map(x =>
            <path key={x} d={`M ${x} 0 v ${-guide}`} stroke={toolInk} strokeDasharray="3 2" />)}
        {ticks.map(({x, value}) => <g key={x}>
            <path d={`M ${x} 0 v 6`} stroke={toolInk} />
            {(value === 0 || value === length || (scale > 13 && value! % 2 === 0)) &&
                <text x={x} y="19" textAnchor="middle" fill="#1e3a8a" fontSize="10">{value}</text>}
        </g>)}
        <text x={length * scale + 12} y="19" fill="#1e3a8a" fontSize="11">cm</text>
    </g>;
}

function Protractor({origin, radius, working}: {origin: Point; radius: number; working: boolean}) {
    const {x, y} = origin;
    return <g data-role="construction-protractor" stroke={toolInk} strokeWidth="1">
        <path d={`M ${x - radius} ${y} A ${radius} ${radius} 0 0 1 ${x + radius} ${y} Z`} fill="#dbeafe" fillOpacity=".85" />
        {Array.from({length: 19}, (_, index) => {
            const degrees = 10 * index, major = degrees % 30 === 0;
            const outer = pointOnAngleCircle(x, y, radius, degrees), inner = pointOnAngleCircle(x, y, radius - (major ? 7 : 4), degrees);
            return <line key={degrees} x1={outer.x} y1={outer.y} x2={inner.x} y2={inner.y} />;
        })}
        <g stroke="none" fill="#1e3a8a" fontSize="10" textAnchor="middle">
            <text x={x + radius - 12} y={y - 5}>0</text>
            <text x={x} y={y - radius + 17}>90</text>
            <text x={x - radius + 12} y={y - 5}>180</text>
        </g>
        {working && <path d={`M ${x} ${y} v ${-radius + 21}`} strokeDasharray="4 3" strokeWidth="2" />}
    </g>;
}

function Compass({needle, pencil, lift}: {needle: Point; pencil: Point; lift: number}) {
    const hinge = {x: (needle.x + pencil.x) / 2, y: (needle.y + pencil.y) / 2 - lift};
    return <g data-role="construction-compass">
        <path d={`M ${needle.x} ${needle.y} L ${hinge.x} ${hinge.y} L ${pencil.x} ${pencil.y}`}
            stroke={toolInk} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d={`M ${hinge.x} ${hinge.y} v -10`} stroke={toolInk} strokeWidth="5" strokeLinecap="round" />
        <circle cx={hinge.x} cy={hinge.y} r="5" fill="#dbeafe" stroke={toolInk} />
    </g>;
}

function PhysicalToolTray({circle}: {circle: boolean}) {
    return <svg viewBox="0 0 334 82" className="mx-auto block h-[82px] max-w-full" role="img"
        aria-label={circle ? 'Ruler and compass ready for construction' : 'Ruler and protractor ready for construction'}>
        <Ruler origin={{x: 24, y: 29}} scale={25} length={6} />
        {circle ? <Compass needle={{x: 230, y: 65}} pencil={{x: 300, y: 65}} lift={48} />
            : <Protractor origin={{x: 252, y: 68}} radius={52} working={false} />}
    </svg>;
}

function MarkedPoint({point, label, dx, dy}: {point: Point; label: string; dx: number; dy: number}) {
    return <g><circle cx={point.x} cy={point.y} r="4" fill={ink} />
        <text x={point.x + dx} y={point.y + dy} fill="#064e3b" fontSize="16" fontWeight="600">{label}</text>
    </g>;
}

function CircleConstruction({data, physical}: {data: Extract<Problem, {form: 'circle'}>; physical: boolean}) {
    const scale = Math.min(20, 92 / data.givens.radius);
    const project = (point: ConstrainedDrawingPoint) => ({x: 245 + point.x * scale, y: 120 - point.y * scale});
    const center = project(data.frame.center), endpoint = project(data.frame.radiusPoint);
    return <>
        <circle cx={center.x} cy={center.y} r={endpoint.x - center.x} fill="#ecfdf5" stroke={ink} strokeWidth="3" />
        {physical && <Ruler origin={{x: center.x, y: center.y + 13}} scale={scale} length={data.givens.radius} guide={13} />}
        <line x1={center.x} y1={center.y} x2={endpoint.x} y2={endpoint.y} stroke={ink} strokeWidth="2" />
        {physical && <Compass needle={center} pencil={endpoint} lift={46} />}
        <MarkedPoint point={center} label={data.frame.center.id} dx={-17} dy={-8} />
        <MarkedPoint point={endpoint} label={data.frame.radiusPoint.id} dx={8} dy={-8} />
        <text x={(center.x + endpoint.x) / 2} y={center.y + (physical ? 54 : 26)} textAnchor="middle" fill="#064e3b" fontSize="16">{data.givens.radius} cm</text>
    </>;
}

function LinearConstruction({data, physical}: {data: Exclude<Problem, {form: 'circle'}>; physical: boolean}) {
    const scale = 23;
    const points = data.frame.vertices.map(point => ({x: 100 + point.x * scale, y: 214 - point.y * scale, id: point.id}));
    const [a, b, c] = points;
    const d = points[3];
    const topLeft = d ?? c;
    const base = data.form === 'triangle' ? data.givens.base : data.givens.bottom;
    return <>
        {physical && <>
            <Ruler origin={{x: a.x, y: a.y + 14}} scale={scale} length={base} guide={14} />
            <Protractor origin={a} radius={65} working />
        </>}
        <polygon points={points.map(point => `${point.x},${point.y}`).join(' ')}
            fill="#dcfce7" fillOpacity={physical ? '.45' : '1'} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
        <path d={`M ${a.x + 15} ${a.y} v -15 h -15`} fill="none" stroke={ink} strokeWidth="2" />
        <g fill="#064e3b" fontSize="15" fontWeight="600">
            <text x={a.x + 24} y={a.y - 17}>90°</text>
            <text x={a.x - 15} y={(a.y + topLeft.y) / 2} textAnchor="end">{data.givens.height} cm</text>
            <text x={(a.x + b.x) / 2} y={a.y + (physical ? 59 : 24)} textAnchor="middle">{base} cm</text>
            {data.form === 'right-trapezoid' && <>
                <text x={(topLeft.x + c.x) / 2} y={topLeft.y - 16} textAnchor="middle">{data.givens.top} cm</text>
                <g stroke={ink} strokeWidth="2" fill="none" data-role="parallel-side-marks">
                    {[[(a.x + b.x) / 2, a.y], [(topLeft.x + c.x) / 2, c.y]].map(([x, y]) =>
                        <path key={y} d={`M ${x - 6} ${y - 5} l 8 5 l -8 5`} />)}
                </g>
            </>}
        </g>
        {points.map(point => <MarkedPoint key={point.id} point={point} label={point.id}
            dx={point.id === 'B' || point.id === 'C' && d ? 8 : -18} dy={point.id === 'A' || point.id === 'B' ? 9 : -8} />)}
    </>;
}

function DigitalToolbar({data, solution}: {data: Problem; solution: boolean}) {
    const operations = data.form === 'circle' ? ['Center point', 'Circle with radius']
        : data.form === 'triangle' ? ['Segment length', 'Perpendicular', 'Join points']
            : ['Segment length', 'Perpendicular', 'Parallel', 'Join points'];
    const entries = data.form === 'circle' ? ['Center O', `Radius ${data.givens.radius} cm`]
        : data.form === 'triangle' ? [`AB ${data.givens.base} cm`, 'Perpendicular at A', `AC ${data.givens.height} cm`]
            : [`AB ${data.givens.bottom} cm`, `AD ${data.givens.height} cm`, `DC ∥ AB · ${data.givens.top} cm`];
    return <div className="border-b border-sky-200 bg-sky-50 px-4 py-3" data-role="geometry-software">
        <div className="flex flex-wrap gap-2 text-sm font-medium text-sky-950">
            {operations.map(operation => <span className="rounded border border-sky-200 bg-white px-2 py-1" key={operation}>{operation}</span>)}
        </div>
        {solution && <p className="mt-2 text-sm text-sky-950" data-role="geometry-software-entries">{entries.join('  →  ')}</p>}
    </div>;
}

function GivenMeasurements({data}: {data: Problem}) {
    switch (data.form) {
        case 'triangle':
            return <p>AB = {data.givens.base} cm, AC = {data.givens.height} cm, and ∠BAC = {data.givens.includedAngle}°.</p>;
        case 'right-trapezoid':
            return <p>AB ∥ DC. AB = {data.givens.bottom} cm, DC = {data.givens.top} cm, AD = {data.givens.height} cm, and ∠DAB = {data.givens.adjacentAngle}°.</p>;
        case 'circle':
            return <p>Center O. Radius OP = {data.givens.radius} cm.</p>;
    }
}

export function MeasuredShapeDrawingView({data, presentation, solution}: {data: Problem; presentation: Presentation; solution: boolean}) {
    const physical = presentation === 'physical-tools', digital = presentation === 'digital';
    const instruction = physical
        ? data.form === 'circle' ? 'Set the compass opening on the ruler and draw about O.' : 'Use the ruler for lengths and the protractor for the marked angle.'
        : digital ? 'Draw and label the figure in the geometry workspace.' : 'Sketch freehand and label the given lengths and relationships.';
    return <main className="mx-auto max-w-[650px] rounded-2xl border border-slate-200 bg-white p-5 text-slate-900">
        <h1 className="text-xl font-semibold">Draw a {formNames[data.form]} that meets these conditions</h1>
        <div className="mt-3 rounded-lg bg-slate-100 p-3 font-medium"><GivenMeasurements data={data} /></div>
        <p className="mt-3">{instruction}</p>
        <section className="mt-4 overflow-hidden rounded-xl border border-slate-200" aria-label="Drawing workspace">
            {digital && <DigitalToolbar data={data} solution={solution} />}
            {physical && !solution && <PhysicalToolTray circle={data.form === 'circle'} />}
            {solution ? <svg viewBox="0 0 480 286" className="mx-auto block w-full max-w-[480px]" role="img"
                aria-label={`Completed and labeled ${formNames[data.form]}`} data-role="completed-construction">
                {data.form === 'circle' ? <CircleConstruction data={data} physical={physical} /> : <LinearConstruction data={data} physical={physical} />}
            </svg> : <div className="h-[210px] bg-slate-50 p-4 text-slate-600" data-role="drawing-space">Draw here</div>}
        </section>
    </main>;
}
