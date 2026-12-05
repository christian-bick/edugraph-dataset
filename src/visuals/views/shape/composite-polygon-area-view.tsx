import type {CompositePolygonMeasuresProblem as Problem, PolygonAreaSegment} from '../../../types/problems.ts';
import {exactNumericValue} from '../operations/numerical-power-expression-format.tsx';
import {PolygonAreaArithmetic} from './polygon-area-format.tsx';

const lengthUnits = {meters: 'm', centimeters: 'cm'} as const;
const areaUnits = {'square-meters': 'm²', 'square-centimeters': 'cm²'} as const;
const numberValue = (value: Problem['points'][number]['x']) => value.numerator / value.denominator;

function CompositePolygonDiagram({data, story, solution}: {data: Problem; story: boolean; solution: boolean}) {
    const scale = Math.min(365 / Math.max(...data.points.map(point => numberValue(point.x))),
        172 / Math.max(...data.points.map(point => numberValue(point.y))));
    const points = new Map(data.points.map(point => [point.id, {
        x: 98 + scale * numberValue(point.x), y: 210 - scale * numberValue(point.y)
    }]));
    const coordinate = (id: string) => points.get(id)!;
    const polygon = (boundary: readonly string[]) => boundary.map(id => {
        const {x, y} = coordinate(id);
        return `${x},${y}`;
    }).join(' ');
    const segmentLine = (segment: PolygonAreaSegment) => {
        const from = coordinate(segment.fromId), to = coordinate(segment.toId);
        return {x1: from.x, y1: from.y, x2: to.x, y2: to.y};
    };
    const roof = segmentLine(data.dimensions.roofRise.segment);
    const unit = lengthUnits[data.units.length];
    return <svg viewBox="0 0 568 260" className="mx-auto block w-full max-w-[568px]" role="img"
        aria-label={solution ? 'The outlined region partitioned into two rectangles and a triangle' : 'The outlined region with given lengths'}
        data-role="composite-polygon-diagram">
        {solution && <>
            <polygon points={polygon(data.pentagon.boundary)} fill="#dcfce7" />
            <polygon points={polygon(data.extension.boundary)} fill="#dbeafe" />
        </>}
        <polygon points={polygon(data.boundary)} fill={solution ? 'none' : '#f1f5f9'} stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
        {solution && <g stroke="#15803d" strokeWidth="2" strokeDasharray="6 4" data-role="composite-polygon-partition">
            <line {...segmentLine(data.contact)} />
            <line {...segmentLine({fromId: 'wall-left', toId: 'wall-right'})} />
        </g>}
        <g fill="none" stroke="#64748b" strokeWidth="1.5">
            <line {...roof} strokeDasharray="3 3" />
            <path d={`M ${roof.x1} ${roof.y1} h -8 v -8 h 8`} />
        </g>
        <g fill="#0f172a" fontSize="16" fontWeight="600" paintOrder="stroke" stroke="#fff" strokeWidth="4" strokeLinejoin="round">
            {Object.entries(data.dimensions).map(([name, dimension]) => {
                if (story && name === data.context.dimensionThroughText) return null;
                const {x1, y1, x2, y2} = segmentLine(dimension.segment);
                const offsets = {
                    pentagonBase: {dx: 0, dy: 20, anchor: 'middle'},
                    wallHeight: {dx: -10, dy: 4, anchor: 'end'},
                    roofRise: {dx: -8, dy: 4, anchor: 'end'},
                    extensionWidth: {dx: 0, dy: 19, anchor: 'middle'},
                    extensionHeight: {dx: 10, dy: 4, anchor: 'start'}
                } as const;
                const {dx, dy, anchor} = offsets[name as keyof typeof offsets];
                return <text key={name} data-dimension={name} x={(x1 + x2) / 2 + dx} y={(y1 + y2) / 2 + dy}
                    textAnchor={anchor}>{exactNumericValue(dimension.value)} {unit}</text>;
            })}
        </g>
    </svg>;
}

function CompositePolygonWork({data}: {data: Problem}) {
    const {pentagon, extension, totalArea} = data;
    const squareUnit = areaUnits[data.units.area];
    return <section className="mt-4 space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950" data-role="composite-polygon-work">
        <h2 className="font-semibold">Separate the pieces and add their areas</h2>
        <p>Rectangle under the roof <PolygonAreaArithmetic value={pentagon.rectangleArea} /> {squareUnit}</p>
        <p>Triangle above the wall <PolygonAreaArithmetic value={pentagon.doubledRoofArea} /> and <PolygonAreaArithmetic value={pentagon.roofArea} /> {squareUnit}</p>
        <p>Whole pentagon <PolygonAreaArithmetic value={pentagon.area} /> {squareUnit}</p>
        <p>Rectangular extension <PolygonAreaArithmetic value={extension.area} /> {squareUnit}</p>
        <p className="font-semibold" data-role="composite-polygon-answer">Total area <PolygonAreaArithmetic value={totalArea} /> {squareUnit}</p>
    </section>;
}

export function CompositePolygonAreaView({data, story, isSolutionView}: {data: Problem; story: boolean; isSolutionView: boolean}) {
    const length = lengthUnits[data.units.length];
    const squareUnit = areaUnits[data.units.area];
    const storyName = data.context.kind === 'garden-bed' ? 'garden bed' : 'fabric panel';
    const proseDimension = data.dimensions[data.context.dimensionThroughText];
    return <main className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900" style={{width: 800, maxWidth: '96vw'}}>
        <h1 className="text-xl font-semibold">Find the area of the whole region</h1>
        {story && <p className="mt-3" data-role="composite-polygon-story">
            A rectangular extension is attached to one side of the five-sided {storyName}. The extension runs {exactNumericValue(proseDimension.value)} {length} along that side.
        </p>}
        <p className="mt-3">Draw cuts to separate nonoverlapping pieces. Calculate each area and give the total in {squareUnit}.</p>
        <div className="mt-4 rounded-xl border border-slate-200 p-3"><CompositePolygonDiagram data={data} story={story} solution={isSolutionView} /></div>
        {isSolutionView ? <CompositePolygonWork data={data} /> : <div className="mt-4 space-y-2 rounded-xl border border-dashed border-slate-300 p-4 text-slate-600"
            data-role="composite-polygon-response">
            <p>Piece areas ____________________</p>
            <p>Total area ____________________ {squareUnit}</p>
        </div>}
    </main>;
}
