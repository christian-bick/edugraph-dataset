import type {AreaDecompositionProblem} from '../../../types/problems.ts';

function RectanglePieceDiagram({data, solution}: {data: AreaDecompositionProblem; solution: boolean}) {
    const rectilinear = data.kind === 'rectilinear';
    const height = rectilinear ? data.totalHeight : data.height;
    const shorterHeight = rectilinear ? data.bottomHeight : data.height;
    const scale = 40, left = 95, top = 40;
    const split = left + data.leftWidth * scale, right = split + data.rightWidth * scale, bottom = top + height * scale;
    // Keep the story measurement essential in Q by drawing the highlighted side schematically.
    const arm = rectilinear && !solution ? top + (bottom - top) * .53 : bottom - shorterHeight * scale;
    const shape = `M ${left} ${top} H ${split} V ${arm} H ${right} V ${bottom} H ${left} Z`;
    return <svg viewBox="0 0 537 280" className="mx-auto block w-full max-w-[537px]" aria-label="Plan of the two-piece planting area"
        role="img" data-role="rectangle-piece-diagram">
        <path d={shape} fill="#f1f5f9" />
        {solution && <g data-role="rectangle-piece-cut">
            <rect x={left} y={top} width={split - left} height={bottom - top} fill="#dcfce7" />
            <rect x={split} y={arm} width={right - split} height={bottom - arm} fill="#dbeafe" />
            <line x1={split} y1={arm} x2={split} y2={bottom} stroke="#047857" strokeWidth="2" strokeDasharray="5 3" />
        </g>}
        <path d={shape} fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
        <path d={`M ${right + 10} ${arm} h 7 V ${bottom} h -7`} stroke="#b45309" strokeWidth="2.5" fill="none" />
        <g fill="#0f172a" fontSize="16" fontWeight="600">
            <text x={(left + split) / 2} y={top - 12} textAnchor="middle">{data.leftWidth} m</text>
            <text x={(split + right) / 2} y={arm - 12} textAnchor="middle">{data.rightWidth} m</text>
            {rectilinear && <text x={left - 12} y={(top + bottom) / 2 + 5} textAnchor="end">{height} m</text>}
        </g>
        {rectilinear && !solution && <g transform="translate(431 115)" data-role="rectangular-extension-key">
            <rect x="0" y="0" width="56" height="32" fill="#f1f5f9" stroke="#1e293b" strokeWidth="2" />
            <path d="M66 0 h7 V32 h-7" stroke="#b45309" strokeWidth="2.5" fill="none" />
            <text x="28" y="52" textAnchor="middle" fill="#334155" fontSize="13">Extension</text>
        </g>}
    </svg>;
}

export function RectanglePieceAreaStory({data, solution}: {data: AreaDecompositionProblem; solution: boolean}) {
    const rectilinear = data.kind === 'rectilinear';
    const leftHeight = rectilinear ? data.totalHeight : data.height;
    const rightHeight = rectilinear ? data.bottomHeight : data.height;
    return <main className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900" style={{width: 730, maxWidth: '96vw'}}>
        <h1 className="text-xl font-semibold">Find the total planting area</h1>
        <div className="mt-3 space-y-2" data-role="rectangle-piece-story">
            <p>{rectilinear ? 'A planting bed has a rectangular side extension.' : 'Two rectangular planting beds share an edge.'}
                {' '}The outside edge marked in orange is <strong>{rightHeight} m</strong>{rectilinear ? '.' : ', and the two beds are the same height.'}</p>
            <p>Separate the planting area into nonoverlapping pieces. Calculate each area and add them in square meters.</p>
        </div>
        <section className="mt-4 rounded-xl border border-slate-200 p-3">
            {!solution && rectilinear && <p className="text-right text-sm text-slate-600">Schematic plan</p>}
            <RectanglePieceDiagram data={data} solution={solution} />
        </section>
        {solution ? <section className="mt-4 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950" data-role="rectangle-piece-work">
            <p>Left piece {data.leftWidth} × {leftHeight} = {data.leftArea} m²</p>
            <p>Right piece {data.rightWidth} × {rightHeight} = {data.rightArea} m²</p>
            <p className="font-semibold" data-role="rectangle-piece-answer">Total area {data.leftArea} + {data.rightArea} = {data.totalArea} m²</p>
        </section> : <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-4 text-slate-600" data-role="rectangle-piece-response">
            Piece areas ____________________<br /> Total area ____________________ m²
        </div>}
    </main>;
}
