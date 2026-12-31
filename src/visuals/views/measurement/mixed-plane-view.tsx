import type {ReactNode} from 'react';
import type {AbstractProblem, RenderPayload} from '../../../types/ml-engine.ts';
import type {MixedPlaneFigureProblem} from '../../../types/mixed-plane-figure.ts';
import {isMixedPlaneFigure} from '../../../types/problem-guards/mixed-plane-figure.ts';
import {ViewValidationError} from '../../helpers/validation.ts';

const areaLabel = 'cm²';
const lengthLabel = 'cm';
const exactPi = (constant: number, coefficient: number): string => coefficient ? `${constant} + ${coefficient}π` : String(constant);

function MixedPlaneDrawing({data, solved, area}: {data: MixedPlaneFigureProblem; solved: boolean; area: boolean}) {
    const {width: w, height: h, roofHeight: roof, extensionWidth: extension, extensionHeight, perimeter} = data;
    const radius = perimeter.arc?.radius ?? 0;
    const roofFill = solved && area ? '#dbeafe' : '#eff6ff';
    const capFill = solved && area ? '#fef3c7' : '#eff6ff';
    const baseFill = solved && area ? '#d1fae5' : '#eff6ff';
    const highlight = solved && !area ? '#047857' : '#334155';
    const arc = radius ? `M ${w} 0 A ${radius} ${radius} 0 0 1 ${w} ${h}` : '';
    const step = h - extensionHeight;
    const slope = roof ? Math.hypot(w / 2, roof) : 0;
    const tag = (x: number, y: number, children: ReactNode, anchor: 'middle' | 'start' | 'end' = 'middle') =>
        <text x={x} y={y} textAnchor={anchor} fill="#0f172a" fontSize=".72" fontWeight="600">{children}</text>;
    const showJoins = solved || area;

    return (
        <svg viewBox={`-3.3 ${-roof - 1.8} ${w + Math.max(radius, extension) + 7} ${h + roof + 3.6}`}
            className="mx-auto block h-[330px] w-full max-w-[670px]" role="img" aria-label="Composite plane figure with dimensions">
            <rect width={w} height={h} fill={baseFill} />
            {roof > 0 && <polygon points={`0,0 ${w / 2},${-roof} ${w},0`} fill={roofFill} />}
            {radius > 0 && <path d={`${arc} Z`} fill={capFill} />}
            {extension > 0 && <rect x={w} y={step} width={extension} height={extensionHeight} fill={roofFill} />}
            {perimeter.segments.map(({from, to}, index) => (
                <line key={index} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={highlight} strokeWidth=".12"
                    strokeLinejoin="round" data-role="exterior-segment" />
            ))}
            {radius > 0 && <path d={arc} fill="none" stroke={highlight} strokeWidth=".12" data-role="exterior-arc" />}
            {showJoins && <g stroke="#64748b" strokeWidth=".065" strokeDasharray=".27 .19" data-role="internal-joins">
                {roof > 0 && <line x1={0} y1={0} x2={w} y2={0} />}
                {radius > 0 && <line x1={w} y1={0} x2={w} y2={h} />}
                {extension > 0 && <line x1={w} y1={step} x2={w} y2={h} />}
            </g>}
            {tag(-.32, h / 2, `${h} cm`, 'end')}
            {tag(w / 2, extension ? -.38 : h + .85, `${w} cm`)}
            {roof > 0 && (area ? <>
                <path d={`M ${w / 2} ${-roof} V 0 h .48 v -.48 h -.48`} stroke="#475569" strokeWidth=".065" fill="none" />
                {tag(w / 2 + .28, -roof / 2 + .1, `${roof} cm`, 'start')}
            </> : tag(w * .77, -roof / 2 - .35, `${slope} cm`, 'start'))}
            {radius > 0 && tag(w + radius + .35, h / 2 + .2, `d = ${h} cm`, 'start')}
            {extension > 0 && <>
                {tag(w + extension / 2, step - .36, `${extension} cm`)}
                {tag(w + extension + .35, h - extensionHeight / 2 + .17, `${extensionHeight} cm`, 'start')}
                {solved && tag(w / 2, h + .86, `${w + extension} cm`)}
            </>}
        </svg>
    );
}

function AreaWork({data}: {data: MixedPlaneFigureProblem}) {
    const {area, width, height, roofHeight, perimeter: {arc}} = data;
    return <>
        <p>Rectangle: {width} × {height} = {area.base} {areaLabel}.</p>
        {roofHeight > 0 && <p>Triangle: ({width} × {roofHeight}) ÷ 2 = {area.roof} {areaLabel}.</p>}
        {arc && <p>Semicircle: radius {arc.radius} cm, so ({arc.radius}² × π) ÷ 2 = {area.piCoefficient}π {areaLabel}.</p>}
        <p className="text-xl font-bold" data-role="area-result">Total area = {exactPi(area.base + area.roof, area.piCoefficient)} {areaLabel}.</p>
    </>;
}

function BoundaryWork({data}: {data: MixedPlaneFigureProblem}) {
    const {width, height, extensionWidth, extensionHeight, perimeter: {arc, segments, straightLength}} = data;
    return <>
        {extensionWidth > 0 && <p>The bottom edge is {width} + {extensionWidth} = {width + extensionWidth} cm. The step is {height} − {extensionHeight} = {height - extensionHeight} cm.</p>}
        {data.roofHeight > 0 && <p>The equal sloping edges contribute the same length twice.</p>}
        {arc && <p>The outside arc is half a circumference: (π × {height}) ÷ 2 = {arc.radius}π cm.</p>}
        <p>Outside straight edges: {segments.map(segment => segment.length).join(' + ')} = {straightLength} cm.</p>
        <p className="text-xl font-bold" data-role="perimeter-result">Perimeter = {exactPi(straightLength, arc?.radius ?? 0)} {lengthLabel}.</p>
    </>;
}

export function MixedPlaneView({payload, measure}: {
    payload: RenderPayload<AbstractProblem<MixedPlaneFigureProblem>>;
    measure: 'area' | 'perimeter';
}) {
    const {viewId, problem: {data}, isSolutionView} = payload;
    const area = measure === 'area';
    if (!isMixedPlaneFigure(data) || area && data.figure === 'step') {
        throw new ViewValidationError(viewId, 'Expected a supported exact composite plane figure.');
    }
    return (
        <main className="w-[740px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <p className="text-xl font-semibold">{area
                ? 'Find the area by splitting the figure into parts. Show each area you add.'
                : 'Find the perimeter. Trace the outside and work out any missing lengths.'}</p>
            {!area && data.roofHeight > 0 && <p className="mt-1 text-lg">The two sloping sides have equal length.</p>}
            <MixedPlaneDrawing data={data} solved={isSolutionView} area={area} />
            {isSolutionView && <section className="space-y-1 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-lg text-emerald-950" aria-label="Completed measurement">
                {area ? <AreaWork data={data} /> : <BoundaryWork data={data} />}
            </section>}
        </main>
    );
}
