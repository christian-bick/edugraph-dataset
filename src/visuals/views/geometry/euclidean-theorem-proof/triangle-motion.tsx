import type {EuclideanTriangle, TriangleMotionDeduction, TriangleMotionFact, TriangleMotionProof} from '../../../../types/euclidean-proof-problems.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';

function TriangleDiagram({triangle, scale}: {triangle: EuclideanTriangle; scale: number}) {
    const xs = triangle.map(p => p.x), ys = triangle.map(p => p.y);
    const midX = (Math.min(...xs) + Math.max(...xs)) / 2, midY = (Math.min(...ys) + Math.max(...ys)) / 2;
    const points = triangle.map(p => ({name: p.name, x: 90 + (p.x - midX) * scale, y: 58 - (p.y - midY) * scale}));
    const center = {x: points.reduce((n, p) => n + p.x / 3, 0), y: points.reduce((n, p) => n + p.y / 3, 0)};
    return <svg viewBox="0 0 180 116" width="180" height="116" role="img" aria-label={`Triangle ${triangle.map(p => p.name).join('')}`}>
        <polygon points={points.map(p => `${p.x},${p.y}`).join(' ')} stroke="#1e3a8a" fill="#eff6ff" strokeWidth="2"/>
        {points.map(p => {
            const dx = p.x - center.x, dy = p.y - center.y, length = Math.hypot(dx, dy);
            return <text key={p.name} x={p.x + 12 * dx / length} y={p.y + 12 * dy / length}
                textAnchor="middle" dominantBaseline="central" fontSize="14" fontWeight="600" fill="#172554">{p.name}</text>;
        })}
    </svg>;
}

function triangleNotation([source, target]: TriangleMotionProof['triangles']) {
    const [a, b, c] = source.map(p => p.name) as [string, string, string];
    const [d, e, f] = target.map(p => p.name) as [string, string, string];
    const parts: Record<TriangleMotionFact, string> = {
        'base-length': `${a}${b} = ${d}${e}`, 'first-leg': `${a}${c} = ${d}${f}`, 'second-leg': `${b}${c} = ${e}${f}`,
        'first-angle': `∠${b}${a}${c} = ∠${e}${d}${f}`, 'second-angle': `∠${a}${b}${c} = ∠${d}${e}${f}`,
        'third-angle': `∠${a}${c}${b} = ∠${d}${f}${e}`, 'rigid-motion-map': `a rigid motion sends ${a}, ${b}, ${c} to ${d}, ${e}, ${f}, respectively`
    };
    return {a, b, c, d, e, f, parts};
}

function deductionText(step: TriangleMotionDeduction, {a, b, c, d, e, f, parts}: ReturnType<typeof triangleNotation>) {
    switch (step.by) {
    case 'isometry-invariants':
        return `A rigid motion preserves distances and angle measures. The image of each segment joins its two corresponding endpoints, and each angle maps to the angle between the corresponding rays. Hence ${parts['base-length']}, ${parts['first-leg']}, ${parts['second-leg']}, ${parts['first-angle']}, ${parts['second-angle']}, and ${parts['third-angle']}.`;
    case 'translation-and-rotation':
        return `Translate ${a} onto ${d}. Rotate about ${d} until the image of ray ${a}${b} lies along ray ${d}${e}. Since ${parts['base-length']}, the image of ${b} is exactly ${e}.`;
    case 'base-line-reflection':
        return `If the image of ${c} and ${f} lie on opposite sides of line ${d}${e}, reflect across that line. This fixes ${d} and ${e}. The image ${c}′ and ${f} now lie in the same open half-plane because both triangles are nondegenerate.`;
    case 'two-rays':
        return `By ${parts['first-angle']}, the rays from ${d} to ${c}′ and ${f} coincide on this side of the base. By ${parts['second-angle']}, the same holds for the rays from ${e}. These two noncollinear rays meet in exactly one point, so ${c}′ = ${f}.`;
    case 'ray-and-distance':
        return `By ${parts['first-angle']}, the ray from ${d} to ${c}′ is ray ${d}${f} on this side of the base. Since ${parts['first-leg']}, both points are the same distance from ${d}. A ray has exactly one point at that distance, so ${c}′ = ${f}.`;
    case 'two-distances':
        return `Both ${c}′ and ${f} have distances r = ${a}${c} from ${d} and s = ${b}${c} from ${e}. To see uniqueness, take ${d} = (0, 0) and ${e} = (h, 0), where h > 0. For either point, x² + y² = r² and (x − h)² + y² = s². Subtraction gives x = (r² − s² + h²)/(2h). Then y² is fixed, and the common half-plane fixes the sign of y. Thus ${c}′ = ${f}.`;
    case 'composition-of-isometries':
        return `The composition of these rigid motions sends ${a}, ${b}, ${c} to ${d}, ${e}, ${f}. By the rigid-motion definition the triangles are congruent.`;
    }
}

export function TriangleMotionExercise({data, solution}: {data: TriangleMotionProof; solution: boolean}) {
    const names = triangleNotation(data.triangles);
    const {a, b, c, d, e, f, parts} = names;
    const equivalence = data.claim === 'correspondence-equivalence';
    const largestExtent = Math.max(...data.triangles.flatMap(triangle =>
        (['x', 'y'] as const).map(axis => Math.max(...triangle.map(p => p[axis])) - Math.min(...triangle.map(p => p[axis])))));
    return <ExerciseCard title={equivalence ? 'Prove the triangle correspondence theorem' : `Derive the ${data.criterion.toUpperCase()} congruence criterion`}>
        <p>Let △{a}{b}{c} and △{d}{e}{f} be arbitrary nondegenerate triangles, with {a} ↔ {d}, {b} ↔ {e}, and {c} ↔ {f}.</p>
        <div className="flex flex-wrap gap-3">{data.triangles.map(triangle =>
            <TriangleDiagram key={triangle[0].name} triangle={triangle} scale={78 / largestExtent}/>)}</div>
        {data.givens.length > 0 && <p><strong>Given </strong>{data.givens.map(fact => parts[fact]).join(', ')}.</p>}
        {equivalence ? <p>Prove that a rigid motion sends the first triangle to the second in this order if and only if
            all three corresponding sides have equal lengths and all three corresponding angles have equal measures.
            Write a proof of both directions. Explain why each inference holds for any such triangles.</p> :
            <p>Starting with the given equalities, write a proof that a rigid motion sends the first triangle to the second in this order.
                Explain how you align the figures and why the position of the final vertex is forced.</p>}
        {solution && <WorkedAnswer>{data.derivations.map((branch, i) => <section key={i} className="space-y-1">
            {branch.assumptions.length > 0 && <p><strong>{i === 0 ? 'Forward' : 'Converse'}</strong>
                {i === 0 ? ` — Suppose ${parts['rigid-motion-map']}.` : ' — Suppose all six corresponding parts are equal.'}</p>}
            <ol className="ml-5 list-decimal space-y-1">{branch.steps.map(step =>
                <li key={step.result}>{deductionText(step, names)}</li>)}</ol>
        </section>)}</WorkedAnswer>}
    </ExerciseCard>;
}
