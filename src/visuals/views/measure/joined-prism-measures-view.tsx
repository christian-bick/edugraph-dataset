import type {ReactNode} from 'react';
import type {CompositePrismVolumeProblem, JoinedPrismMeasuresProblem} from '../../../types/problems.ts';
import {JoinedPrismDiagram} from './joined-prism-diagrams.tsx';

type Assembly = CompositePrismVolumeProblem | JoinedPrismMeasuresProblem;

function AssemblyCard({title, data, story, isSolutionView, children}: {
    title: string; data: Assembly; story: boolean; isSolutionView: boolean; children: ReactNode;
}) {
    return <main className="w-[760px] max-w-[96vw] space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {story && <AssemblyStory data={data} />}
        {!story && !isSolutionView && data.kind === 'joined-prism-measures' && data.assembly === 'cubes' && <p>
            Two cubes make up this solid. Each marked length is an edge of one cube.
        </p>}
        <div className="rounded-lg border border-slate-200 bg-white p-2" data-role="solid-to-decompose">
            <JoinedPrismDiagram data={data} partitioned={isSolutionView} story={story} />
        </div>
        {children}
    </main>;
}

function AssemblyStory({data}: {data: Assembly}) {
    const description = data.kind === 'composite-prism-volume'
        ? `A builder makes a stepped storage platform. Its depth from front to back is ${data.parts[0].dimensions.depth} u everywhere.`
        : data.assembly === 'cubes'
            ? `A builder puts a smaller cube with edge length ${data.upperEdge} ${data.unit} on one corner of a larger cube.`
            : `A builder makes a solid with the same triangular outline at both ends. The ends are ${data.depth} ${data.unit} apart.`;
    return <p className="rounded-lg border-l-4 border-blue-500 bg-white p-3" data-role="joined-prism-story">
        {description} {data.kind === 'joined-prism-measures' && data.task === 'surface' ? 'The builder will coat the outside.' : ''}
    </p>;
}

function VolumeWork({data}: {data: Assembly}) {
    if (data.kind === 'composite-prism-volume') {
        const [left, right] = data.parts;
        const {volumeSum} = data;
        return <section className="space-y-1 rounded-lg bg-emerald-50 p-3" data-role="joined-volume-work">
            <p>Split the solid at the step into rectangular prisms A and B.</p>
            <p>A: {left.dimensions.length} × {left.dimensions.depth} × {left.dimensions.height} = {left.volumeCubicUnits} u³.</p>
            <p>B: {right.dimensions.length} × {right.dimensions.depth} × {right.dimensions.height} = {right.volumeCubicUnits} u³.</p>
            <p className="font-semibold" data-role="joined-volume-sum">{volumeSum.addendsCubicUnits.join(' + ')} = {volumeSum.totalCubicUnits} u³.</p>
        </section>;
    }
    const {unit, componentVolumes, totalVolume} = data;
    return <section className="space-y-1 rounded-lg bg-emerald-50 p-3" data-role="joined-volume-work">
        {data.assembly === 'cubes' ? <>
            <p>Split at the contact between the cubes. A is the lower cube and B is the upper cube.</p>
            <p>A: {data.lowerEdge} × {data.lowerEdge} × {data.lowerEdge} = {componentVolumes[0]} {unit}³.</p>
            <p>B: {data.upperEdge} × {data.upperEdge} × {data.upperEdge} = {componentVolumes[1]} {unit}³.</p>
        </> : <>
            <p>Split along the height of the end face. The two right triangles extend through the full depth to form two prisms.</p>
            <p>A: {data.leftWidth} × {data.commonHeight} ÷ 2 = {data.baseAreas[0]} {unit}², then {data.baseAreas[0]} × {data.depth} = {componentVolumes[0]} {unit}³.</p>
            <p>B: {data.rightWidth} × {data.commonHeight} ÷ 2 = {data.baseAreas[1]} {unit}², then {data.baseAreas[1]} × {data.depth} = {componentVolumes[1]} {unit}³.</p>
        </>}
        <p>The pieces meet without overlapping in volume.</p>
        <p className="font-semibold" data-role="joined-volume-sum">{componentVolumes.join(' + ')} = {totalVolume} {unit}³.</p>
    </section>;
}

function ContactTile({label, width, height, fullWidth, fullHeight, unit, area}: {
    label: string; width: number; height: number; fullWidth: number; fullHeight: number;
    unit: JoinedPrismMeasuresProblem['unit']; area: number;
}) {
    const scale = Math.min(93 / fullWidth, 57 / fullHeight);
    const x = (130 - fullWidth * scale) / 2;
    const y = (73 - fullHeight * scale) / 2;
    const w = width * scale, h = height * scale;
    return <figure className="space-y-1 rounded-lg border border-rose-200 bg-white p-2 text-center" data-role="excluded-contact-surface">
        <figcaption className="text-sm font-semibold">{label}</figcaption>
        <svg viewBox="0 0 130 73" className="mx-auto w-full max-w-[130px]" role="img" aria-label="The crossed patch is hidden at the join">
            <rect x={x} y={y} width={fullWidth * scale} height={fullHeight * scale} fill="#dbeafe" stroke="#334155" strokeWidth="1.5" />
            <rect x={x} y={y} width={w} height={h} fill="#fecdd3" stroke="#be123c" strokeWidth="1.5" />
            <path d={`M${x},${y} l${w},${h} m${-w},0 l${w},${-h}`} fill="none" stroke="#9f1239" strokeWidth="2" />
        </svg>
        <p className="text-sm">{width} × {height} = {area} {unit}² hidden</p>
    </figure>;
}

function HiddenContacts({data}: {data: JoinedPrismMeasuresProblem}) {
    const square = data.assembly === 'cubes';
    const width = square ? data.upperEdge : data.commonHeight;
    const height = square ? data.upperEdge : data.depth;
    const firstHeight = square ? data.lowerEdge : height;
    const firstWidth = square ? data.lowerEdge : width;
    const tile = {width, height, unit: data.unit, area: data.contactArea};
    return <div className="grid grid-cols-2 gap-3" data-role="joined-contact-patches">
        <ContactTile {...tile} label={square ? 'Patch on the top of A' : 'Contact face of A'} fullWidth={firstWidth} fullHeight={firstHeight} />
        <ContactTile {...tile} label={square ? 'Bottom face of B' : 'Contact face of B'} fullWidth={width} fullHeight={height} />
    </div>;
}

function SurfaceWork({data}: {data: JoinedPrismMeasuresProblem}) {
    const [first, second] = data.componentSurfaceAreas;
    const {unit, contactArea, exteriorSurfaceArea} = data;
    return <section className="space-y-2 rounded-lg bg-emerald-50 p-3" data-role="joined-surface-work">
        {data.assembly === 'cubes' ? <>
            <p>Count six square faces for each cube before excluding the contact patches.</p>
            <p>A: 6 × {data.lowerEdge} × {data.lowerEdge} = {first} {unit}².</p>
            <p>B: 6 × {data.upperEdge} × {data.upperEdge} = {second} {unit}².</p>
        </> : <>
            <p>Each prism has two triangular ends and three rectangular faces before joining.</p>
            <p>A: one triangular end is {data.leftWidth} × {data.commonHeight} ÷ 2 = {data.baseAreas[0]} {unit}².</p>
            <p>2 × {data.baseAreas[0]} + ({data.leftWidth} + {data.leftSlant} + {data.commonHeight}) × {data.depth} = {first} {unit}².</p>
            <p>B: one triangular end is {data.rightWidth} × {data.commonHeight} ÷ 2 = {data.baseAreas[1]} {unit}².</p>
            <p>2 × {data.baseAreas[1]} + ({data.rightWidth} + {data.rightSlant} + {data.commonHeight}) × {data.depth} = {second} {unit}².</p>
        </>}
        <p>The join hides a patch on each piece. Remove those two patches and add the exposed areas.</p>
        <HiddenContacts data={data} />
        <p className="font-semibold" data-role="joined-exterior-area-sum">
            ({first} − {contactArea}) + ({second} − {contactArea}) = {exteriorSurfaceArea} {unit}².
        </p>
    </section>;
}

export function CompositeVolumeDecompositionBody({data, isSolutionView, story}: {data: Assembly; isSolutionView: boolean; story: boolean}) {
    const unit = data.kind === 'composite-prism-volume' ? 'u' : data.unit;
    return <AssemblyCard title="Find the volume of the whole solid" data={data} story={story} isSolutionView={isSolutionView}>
        {isSolutionView ? <VolumeWork data={data} /> : <p>
            Show how to split the solid into two prisms with no overlapping interiors. Find each volume and add them. Give your answer in {unit}³.
        </p>}
    </AssemblyCard>;
}

export function JoinedPrismSurfaceArea({data, isSolutionView, story}: {data: JoinedPrismMeasuresProblem; isSolutionView: boolean; story: boolean}) {
    return <AssemblyCard title="Find the exterior surface area" data={data} story={story} isSolutionView={isSolutionView}>
        {isSolutionView ? <SurfaceWork data={data} /> : <p>
            Divide the solid into its two pieces. Decide which faces or parts of faces are on the outside and add their areas in {data.unit}².
        </p>}
    </AssemblyCard>;
}
