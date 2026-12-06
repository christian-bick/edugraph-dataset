import type {TrapezoidAreaDecompositionProblem as Problem} from '../../../types/problems.ts';
import {exactNumericValue} from '../operations/numerical-power-expression-format.tsx';

function TrapezoidDiagram({data, solution}: {data: Problem; solution: boolean}) {
    const [leftWidth, rightWidth] = data.widths;
    const [leftHeight, middleHeight, rightHeight] = data.heights;
    const scale = Math.min(350 / (leftWidth + rightWidth), 150 / Math.max(...data.heights));
    const left = 95, cut = left + leftWidth * scale, right = cut + rightWidth * scale;
    const base = 205;
    const [leftTop, middleTop, rightTop] = data.heights.map(height => base - height * scale);
    const leftPiece = `${left},${base} ${cut},${base} ${cut},${middleTop} ${left},${leftTop}`;
    const rightPiece = `${cut},${base} ${right},${base} ${right},${rightTop} ${cut},${middleTop}`;
    const heights = [[left, leftTop], [right, rightTop], ...(solution ? [[cut, middleTop]] : [])] as const;
    return <svg viewBox="0 0 540 252" className="mx-auto block w-full max-w-[540px]" role="img"
        aria-label={solution ? 'A trapezoid divided into two trapezoids' : 'A measured trapezoid with two marked parallel sides'}
        data-role="parallel-trapezoid-diagram">
        <polygon points={`${left},${base} ${right},${base} ${right},${rightTop} ${left},${leftTop}`}
            fill="#f1f5f9" stroke="#1e293b" strokeWidth="2.5" />
        {solution && <>
            <polygon points={leftPiece} fill="#dcfce7" stroke="#15803d" strokeWidth="1.5" />
            <polygon points={rightPiece} fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.5" />
            <line x1={cut} y1={middleTop} x2={cut} y2={base} stroke="#1e293b" strokeWidth="2" strokeDasharray="5 4"
                data-role="trapezoid-partition-cut" />
        </>}
        <g fill="none" stroke="#334155" strokeWidth="1.5" data-role="parallel-side-marks">
            {heights.map(([x, top]) => {
                const y = (base + top) / 2;
                return <path key={x} d={`M${x - 5},${y + 3} L${x},${y - 4} L${x + 5},${y + 3}`} />;
            })}
            <path d={`M${left},${base - 9} h9 v9 M${right - 9},${base} v-9 h9`} />
        </g>
        <g fill="none" stroke="#64748b" strokeWidth="1.5">
            <path d={`M${left},${base + 7} h${right - left}`} />
            {[left, cut, right].map(x => <path key={x} d={`M${x},${base + 3} v9`} />)}
        </g>
        <circle cx={cut} cy={middleTop} r="4" fill="#0f172a" />
        <g fill="#0f172a" fontSize="15" fontWeight="600" paintOrder="stroke" stroke="#fff" strokeWidth="4"
            strokeLinejoin="round" textAnchor="middle">
            <text x={left - 14} y={(base + leftTop) / 2 + 5} textAnchor="end">{leftHeight} {data.unit}</text>
            <text x={right + 14} y={(base + rightTop) / 2 + 5} textAnchor="start">{rightHeight} {data.unit}</text>
            <text x={cut} y={middleTop - 15}>Height here: {middleHeight} {data.unit}</text>
            <text x={(left + cut) / 2} y={base + 29}>{leftWidth} {data.unit}</text>
            <text x={(cut + right) / 2} y={base + 29}>{rightWidth} {data.unit}</text>
        </g>
    </svg>;
}

export function TrapezoidAreaDecompositionView({data, isSolutionView}: {data: Problem; isSolutionView: boolean}) {
    const squareUnit = `${data.unit}²`;
    const [leftHeight, middleHeight, rightHeight] = data.heights;
    const [leftWidth, rightWidth] = data.widths;
    const [leftArea, rightArea] = data.pieceAreas;
    return <main className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900" style={{width: 800, maxWidth: '96vw'}}>
        <h1 className="text-xl font-semibold">Find the area of the whole region</h1>
        <p className="mt-3">Draw a cut through the marked point parallel to the marked sides.
            Find the areas of the two trapezoids and add them. Give your answer in {squareUnit}.</p>
        <div className="mt-4 rounded-xl border border-slate-200 p-3"><TrapezoidDiagram data={data} solution={isSolutionView} /></div>
        {isSolutionView ? <section className="mt-4 space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950"
            data-role="trapezoid-area-work">
            <p>The cut is parallel to the marked sides, giving a new parallel side for each trapezoid.</p>
            <p>Left area: ({leftHeight} + {middleHeight}) × {leftWidth} ÷ 2 = {exactNumericValue(leftArea)} {squareUnit}</p>
            <p>Right area: ({middleHeight} + {rightHeight}) × {rightWidth} ÷ 2 = {exactNumericValue(rightArea)} {squareUnit}</p>
            <p className="font-semibold">Total area: {exactNumericValue(leftArea)} + {exactNumericValue(rightArea)} = {exactNumericValue(data.totalArea)} {squareUnit}</p>
        </section> : <div className="mt-4 space-y-2 rounded-xl border border-dashed border-slate-300 p-4 text-slate-600">
            <p>Piece areas ____________________</p>
            <p>Total area ____________________</p>
        </div>}
    </main>;
}
