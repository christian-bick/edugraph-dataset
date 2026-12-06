import type {TriangularPrismSurfaceEvidence} from '../../../types/problem-guards/triangular-prism-surface.ts';
import type {NetFaceMeasure} from '../../../types/problems.ts';
import {netNumber, netSquareUnit, netUnit, netValue} from '../shape/polyhedral-net-format.tsx';
import {RightPrismGivens} from './nonrectangular-right-prism-view.tsx';

function FaceArea({measure, name, unit}: {measure: NetFaceMeasure; name: string; unit: string}) {
    const b = netNumber(measure.base), h = netNumber(measure.height);
    const scale = Math.min(87 / b, 52 / h);
    const width = b * scale, height = h * scale;
    const left = 50 - width / 2, right = 50 + width / 2, bottom = 34 + height / 2, top = 34 - height / 2;
    const triangle = measure.kind === 'triangle';
    const apex = triangle && measure.baseOffset.numerator !== 0 ? right : left;
    return <figure className="rounded border border-slate-200 bg-slate-50 p-2 text-center" data-role={triangle ? 'right-prism-end-face' : 'right-prism-lateral-face'}>
        <figcaption className="font-semibold">{name}</figcaption>
        <svg viewBox="0 0 100 68" className="mx-auto w-full max-w-[100px]" aria-hidden="true">
            {triangle
                ? <polygon points={left + ',' + bottom + ' ' + right + ',' + bottom + ' ' + apex + ',' + top}
                    fill="#dbeafe" stroke="#243c52" strokeWidth="1.5" />
                : <rect x={left} y={top} width={width} height={height} fill="#bfdbfe" stroke="#243c52" strokeWidth="1.5" />}
        </svg>
        <div>{netValue(measure.base)} × {netValue(measure.height)}{triangle && ' ÷ 2'} ={' '}
            <span className="whitespace-nowrap">{netValue(measure.area)} {unit}</span></div>
    </figure>;
}

export function TriangularPrismSurfaceArea({evidence, story, isSolutionView}: {
    evidence: TriangularPrismSurfaceEvidence; story: boolean; isSolutionView: boolean;
}) {
    const {data, end, slant, length, ends, sides} = evidence;
    const unit = netUnit(data), squareUnit = netSquareUnit(data);
    const lengthText = netValue(length) + ' ' + unit;
    const outline = {base: {kind: 'triangle' as const, width: netNumber(end.base), height: netNumber(end.height), slant: netNumber(slant)},
        length: netNumber(length)};
    const dimensions = {length: story && !isSolutionView ? 'Prism length' : lengthText,
        width: netValue(end.base) + ' ' + unit, height: netValue(end.height) + ' ' + unit, slant: netValue(slant) + ' ' + unit};
    return <main className="w-[760px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Find the exterior surface area</h1>
        {story && <p className="mt-4 rounded-lg border-l-4 border-blue-500 bg-white p-3" data-role="right-prism-story">
            A maker will cover the entire outside of a closed carton. Its triangular end faces are {lengthText} apart.
        </p>}
        <p className="mt-4">Use the solid to identify its exterior faces. Calculate and add their areas to find the total surface area.</p>
        <RightPrismGivens outline={outline} dimensions={dimensions} />
        {isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4" data-role="right-prism-work">
            <p>The prism has two identical triangular ends and one rectangle along each edge of the triangle.</p>
            <div className="grid grid-cols-2 gap-3">
                {ends.map((measure, index) => <FaceArea key={index} measure={measure} name={index === 0 ? 'First end' : 'Second end'} unit={squareUnit} />)}
            </div>
            <div className="grid grid-cols-3 gap-3">
                {sides.map((measure, index) => <FaceArea key={index} measure={measure} name={'Side ' + (index + 1)} unit={squareUnit} />)}
            </div>
            <p data-role="right-prism-exact-answer">Surface area = {[...ends, ...sides].map(face => netValue(face.area)).join(' + ')} ={' '}
                <strong>{netValue(data.surfaceArea)} {squareUnit}</strong>.</p>
        </section>}
    </main>;
}
