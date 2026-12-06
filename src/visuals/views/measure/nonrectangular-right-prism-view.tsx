import type {ReactNode} from 'react';
import type {RightPrismBase, RightPrismMeasuresProblem} from '../../../types/problems.ts';
import {polygonPoints} from './volume-unit-cube-helpers.ts';

type Point = {x: number; y: number};
type Trapezoid = Extract<RightPrismBase, {kind: 'trapezoid'}>;
type PrismOutline = {base: RightPrismBase; length: number};
type PrismDimensionLabels = {length: string; width: string; height: string; slant?: string; upper?: string};
const colors = {base: '#dbeafe', lateral: '#bfdbfe', outline: '#243c52'};
const midpoint = (a: Point, b: Point): Point => ({x: (a.x + b.x) / 2, y: (a.y + b.y) / 2});
const widthOf = (base: RightPrismBase): number => base.kind === 'triangle' ? base.width : base.lower;

function baseVertices(base: RightPrismBase): readonly Point[] {
    const points = [{x: 0, y: 0}, {x: widthOf(base), y: 0}];
    if (base.kind === 'trapezoid') points.push({x: base.upper, y: -base.height});
    points.push({x: 0, y: -base.height});
    return points;
}

function DiagramLabel({x, y, children, anchor = 'middle'}: Point & {children: ReactNode; anchor?: 'middle' | 'end' | 'start'}) {
    return <text x={x} y={y} textAnchor={anchor} dominantBaseline="middle" fill="#16293a" fontSize="16"
        fontWeight="600" paintOrder="stroke" stroke="#fff" strokeWidth="5" strokeLinejoin="round">{children}</text>;
}

function PrismSolid({outline, lengthLabel, labelOffset}: {outline: PrismOutline; lengthLabel: string; labelOffset: number}) {
    const {base, length} = outline;
    const scale = Math.min(284 / (widthOf(base) + length * 0.9), 147 / (base.height + length * 0.55));
    const dx = length * scale * 0.9;
    const dy = -length * scale * 0.55;
    const width = widthOf(base) * scale + dx;
    const front = baseVertices(base).map(point => ({x: (360 - width) / 2 + point.x * scale, y: 179 + point.y * scale}));
    const back = front.map(point => ({x: point.x + dx, y: point.y + dy}));
    const a = front[1]!, b = back[1]!;
    const lengthPosition = midpoint(a, b);
    return <figure aria-label="Right prism" data-role="right-prism-solid">
        <svg viewBox="0 0 360 229" className="w-full" role="img" aria-label="The two identical ends of the right prism are joined by rectangular faces.">
            <polygon points={polygonPoints(back)} fill="none" stroke="#71839a" strokeDasharray="5 4" strokeWidth="1.5" />
            {front.map((point, index) => {
                const next = (index + 1) % front.length;
                const end = front[next]!;
                const visible = (end.x - point.x) * dy - (end.y - point.y) * dx > 0;
                return visible ? <polygon key={index} points={polygonPoints([point, end, back[next]!, back[index]!])}
                    fill={index % 2 ? colors.lateral : '#e0edfa'} stroke={colors.outline} strokeWidth="2" strokeLinejoin="round" />
                    : <line key={index} x1={point.x} y1={point.y} x2={back[index]!.x} y2={back[index]!.y}
                        stroke="#71839a" strokeDasharray="5 4" strokeWidth="1.5" />;
            })}
            <polygon points={polygonPoints(front)} fill={colors.base} fillOpacity="0.9" stroke={colors.outline} strokeWidth="2" strokeLinejoin="round" />
            <path d={'M ' + a.x + ' ' + (a.y + 5) + ' l 8 14 ' + dx + ' ' + dy + ' l -8 -14'}
                fill="none" stroke="#335374" strokeWidth="1.6" />
            <DiagramLabel x={lengthPosition.x + 14} y={lengthPosition.y + labelOffset}>{lengthLabel}</DiagramLabel>
        </svg>
    </figure>;
}

function PrismBaseDiagram({base, dimensions}: {base: RightPrismBase; dimensions: PrismDimensionLabels}) {
    const scale = Math.min(234 / widthOf(base), 137 / base.height);
    const left = (360 - widthOf(base) * scale) / 2;
    const bottom = (229 + base.height * scale) / 2;
    const points = baseVertices(base).map(point => ({x: left + point.x * scale, y: bottom + point.y * scale}));
    const [a, b, c] = points;
    const d = points[points.length - 1]!;
    const slopeLabel = midpoint(b!, c!);
    return <figure aria-label="Measured end face" data-role="right-prism-measured-base">
        <svg viewBox="0 0 360 229" className="w-full" role="img" aria-label="The measured polygon at either end of the prism.">
            <polygon points={polygonPoints(points)} fill={colors.base} stroke={colors.outline} strokeWidth="2" strokeLinejoin="round" />
            <path d={'M ' + left + ' ' + (bottom - 13) + ' h 13 v 13'} fill="none" stroke={colors.outline} strokeWidth="1.5" />
            <DiagramLabel x={midpoint(a!, b!).x} y={bottom + 15}>{dimensions.width}</DiagramLabel>
            <DiagramLabel x={left - 12} y={midpoint(a!, d).y} anchor="end">{dimensions.height}</DiagramLabel>
            {dimensions.upper && <DiagramLabel x={midpoint(c!, d).x} y={d.y - 15}>{dimensions.upper}</DiagramLabel>}
            {dimensions.slant && <DiagramLabel x={slopeLabel.x + 11} y={slopeLabel.y} anchor="start">{dimensions.slant}</DiagramLabel>}
        </svg>
    </figure>;
}

export function RightPrismGivens({outline, dimensions, labelOffset = 43}: {
    outline: PrismOutline; dimensions: PrismDimensionLabels; labelOffset?: number;
}) {
    return <div className="mt-3 grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-2">
        <div><p className="text-center font-semibold">Right prism</p><PrismSolid outline={outline} lengthLabel={dimensions.length} labelOffset={labelOffset} /></div>
        <div><p className="text-center font-semibold">One end face, viewed straight on</p><PrismBaseDiagram base={outline.base} dimensions={dimensions} /></div>
    </div>;
}

function BaseWork({data}: {data: RightPrismMeasuresProblem}) {
    const {base, baseArea, unit} = data;
    return <p data-role="right-prism-base-work">Area of one end face = {base.kind === 'triangle'
        ? base.width + ' × ' + base.height + ' ÷ 2'
        : '(' + base.lower + ' + ' + base.upper + ') × ' + base.height + ' ÷ 2'} = {baseArea} {unit}².</p>;
}

function LateralFaces({data, base}: {data: RightPrismMeasuresProblem; base: Trapezoid}) {
    const lengths = [base.lower, base.slant, base.upper, base.height];
    const faces = ['Bottom', 'Slanted side', 'Top', 'Upright side'];
    const factor = Math.min(94 / Math.max(...lengths), 60 / data.length);
    return <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" data-role="right-prism-lateral-faces">
        {lengths.map((width, index) => {
            const xSize = width * factor, ySize = data.length * factor;
            return <figure key={faces[index]} className="rounded border border-slate-200 bg-slate-50 p-2 text-center" data-role="right-prism-lateral-face">
                <figcaption className="font-semibold">{faces[index]}</figcaption>
                <svg viewBox="0 0 112 77" className="mx-auto w-full max-w-[112px]" aria-hidden="true">
                    <rect x={(112 - xSize) / 2} y={(77 - ySize) / 2} width={xSize} height={ySize}
                        fill={colors.lateral} stroke={colors.outline} strokeWidth="1.5" />
                </svg>
                <div>{width} × {data.length} = {data.lateralAreas[index]} {data.unit}²</div>
            </figure>;
        })}
    </div>;
}

function EndFaces({data, base}: {data: RightPrismMeasuresProblem; base: Trapezoid}) {
    const scale = Math.min(94 / base.lower, 60 / base.height);
    const corners = baseVertices(base).map(point => ({x: 56 + (point.x - base.lower / 2) * scale, y: 38 + (point.y + base.height / 2) * scale}));
    return <div className="grid grid-cols-2 gap-3" data-role="right-prism-end-faces">
        {['First end', 'Second end'].map(name => <figure key={name}
            className="rounded border border-slate-200 bg-slate-50 p-2 text-center" data-role="right-prism-end-face">
            <figcaption className="font-semibold">{name}</figcaption>
            <svg viewBox="0 0 112 77" className="mx-auto w-full max-w-[112px]" aria-hidden="true">
                <polygon points={polygonPoints(corners)} fill={colors.base} stroke={colors.outline} strokeWidth="1.5" />
            </svg>
            <div>{data.baseArea} {data.unit}²</div>
        </figure>)}
    </div>;
}

export function NonrectangularRightPrismBody({data, story, isSolutionView}: {
    data: RightPrismMeasuresProblem;
    story: boolean;
    isSolutionView: boolean;
}) {
    const {base, length, unit, baseArea} = data;
    const surface = data.task === 'surface' && base.kind === 'trapezoid';
    const object = unit === 'cm' ? 'model' : 'display';
    const solid = base.kind === 'triangle' ? 'triangular' : 'trapezoidal';
    const dimensions = {
        length: story && !isSolutionView ? 'Prism length' : length + ' ' + unit,
        width: widthOf(base) + ' ' + unit, height: base.height + ' ' + unit,
        upper: base.kind === 'trapezoid' ? base.upper + ' ' + unit : undefined,
        slant: surface ? base.slant + ' ' + unit : undefined
    };
    return <main className="w-[760px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">{surface ? 'Find the exterior surface area' : 'Find the prism volume'}</h1>
        {story && <p className="mt-4 rounded-lg border-l-4 border-blue-500 bg-white p-3" data-role="right-prism-story">
            {surface ? 'A maker will cover the entire outside of a ' + object + ' with a thin sheet.'
                : 'A maker will cast a solid ' + object + ' in a right-prism mold.'}
            {' '}Its {solid} end faces are {length} {unit} apart.
        </p>}
        <p className="mt-4">{surface
            ? 'Use the prism drawing to identify its exterior faces. Find their areas and add them to find the total surface area.'
            : 'Find the area of one end face. Use it and the perpendicular prism length to calculate the volume.'}
        </p>
        <RightPrismGivens outline={data} dimensions={dimensions} labelOffset={surface ? 43 : 34} />
        {isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4" data-role="right-prism-work">
            <BaseWork data={data} />
            {surface ? <>
                <p>The prism has two identical end faces and one rectangle along each edge of the trapezoid.</p>
                <EndFaces data={data} base={base} />
                <LateralFaces data={data} base={base} />
                <p data-role="right-prism-exact-answer">Surface area = 2 × {baseArea} + {data.lateralAreas.join(' + ')} = <strong>{data.surfaceArea} {unit}²</strong>.</p>
            </> : <p data-role="right-prism-exact-answer">Volume = end face area × prism length = {baseArea} × {length} = <strong>{data.volume} {unit}³</strong>.</p>}
        </section>}
    </main>;
}
