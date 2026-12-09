import type {PlaneCoordinatePair} from '../../../types/geometry-problems.ts';
import type {TriangleTrigonometricProblem} from '../../../types/problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

type Props = {data: TriangleTrigonometricProblem; answer: boolean};
const n = (value: number, precision = 4) => Number(value.toFixed(precision));

function TriangleDiagram({data, altitude}: {data: TriangleTrigonometricProblem; altitude?: boolean}) {
    const [A, B, C] = data.vertices;
    const xMin = Math.min(A[0], B[0], C[0]), xMax = Math.max(A[0], B[0], C[0]);
    const zoom = Math.min(290 / (xMax - xMin), 144 / C[1]);
    const X = (x: number) => 35 + (x - xMin) * zoom;
    const Y = (y: number) => 169 - y * zoom;
    const point = ([x, y]: PlaneCoordinatePair) => `${X(x)} ${Y(y)}`;
    const [hx, hy] = data.altitudeFoot;
    const exteriorFoot = hx < A[0];
    return <svg viewBox="0 0 360 201" className="w-[380px] max-w-full" role="img" aria-label="Triangle with labeled vertices and sides">
        <path d={`M ${point(A)} L ${point(B)} L ${point(C)} Z`} fill="#eff6ff" stroke="#1e40af" strokeWidth="2" />
        {altitude && <>
            <path d={`M ${point(A)} L ${point(data.altitudeFoot)} L ${point(C)}`} fill="none" stroke="#0f766e" strokeWidth="2" strokeDasharray="5 3" />
            <path d={`M ${X(hx) + 10} ${Y(hy)} v -10 h -10`} stroke="#0f766e" fill="none" />
            <text x={X(hx) + (exteriorFoot ? -10 : 10)} y={Y(hy + (C[1] - hy) / 3)}
                textAnchor={exteriorFoot ? 'end' : 'start'} fill="#0f766e" fontSize="13">h</text>
        </>}
        {[A, B, C].map(([x, y], i) => <text key={i} x={X(x) + (i === 0 ? -12 : i === 1 ? 8 : 0)}
            y={Y(y) + (i === 2 ? -8 : 17)} textAnchor="middle" fontSize="14">{['A', 'B', 'C'][i]}</text>)}
        <text x={X((B[0] + C[0]) / 2) + 9} y={Y(C[1] / 2)} fontSize="13">a</text>
        <text x={X((A[0] + C[0]) / 2) + (altitude && exteriorFoot ? 10 : -13)}
            y={Y(C[1] / 2) - 4} fontSize="13">b</text>
        <text x={X((A[0] + B[0]) / 2)} y={Y(0) + 16} textAnchor="middle" fontSize="13">c</text>
    </svg>;
}

export function TriangleSineAreaDerivationTask({data, answer}: Props) {
    return <ExerciseCard title="Derive the triangle area formula from an altitude">
        <TriangleDiagram data={data} altitude={answer} />
        <p>Draw the altitude from C to line AB. Use sides b and c and their included angle A to derive
            the area. Explain the height if the foot is outside the segment AB.</p>
        {answer && <WorkedAnswer>
            <p>Take AB = c as the base. The perpendicular component of AC has length h = b sin A because
                AC = b and the included angle at A is A.</p>
            <p>If A is obtuse, the altitude meets the extension of AB and the acute angle in the right triangle is 180° − A.
                Its sine is sin A, so the same height formula applies. For A = 90°, h = b.</p>
            <p>Substitute the height into the base–height formula. Area = (c · h)/2 = bc sin A/2.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function TriangleLawProblemTask({data, answer}: Props) {
    const [a, b, c] = data.sides;
    const [A, B] = data.angles;
    const sines = data.law === 'sines';
    const angle = data.unknown === 'angle';
    const law = sines ? 'Sines' : 'Cosines';
    const prompt = sines
        ? angle ? `a = ${n(a)} cm, A = ${n(A)}°, b = ${n(b)} cm, and B is acute.`
            : `a = ${n(a)} cm, A = ${n(A)}°, and B = ${n(B)}°.`
        : angle ? `a = ${n(a)} cm, b = ${n(b)} cm, and c = ${n(c)} cm.`
            : `b = ${n(b)} cm, c = ${n(c)} cm, and A = ${n(A)}°.`;
    const unknown = sines ? angle ? 'angle B' : 'side b' : angle ? 'angle A' : 'side a';
    return <ExerciseCard title={`Find the ${angle ? 'angle' : 'side length'} using the Law of ${law}`}>
        <TriangleDiagram data={data} />
        <p>In the {data.family} triangle, {prompt}</p>
        <p>Find {unknown}. Round to the nearest {angle ? 'tenth of a degree' : 'tenth of a centimeter'}.</p>
        {answer && <WorkedAnswer>
            {sines ? <>
                <p>Match each side with the angle opposite it. Use a/sin A = b/sin B.</p>
                <p>{angle ? <>sin B = {n(b)} · sin({n(A)}°)/{n(a)}. Since B is acute, its value is
                    {' '}{n(B, 1)}°.</> : <>b = {n(a)} · sin({n(B)}°)/sin({n(A)}°) ≈ {n(b, 1)} cm.</>}</p>
            </> : <>
                <p>Angle A is between b and c and opposite a. Use a² = b² + c² − 2bc cos A.</p>
                <p>{angle ? <>cos A = ({n(b)}² + {n(c)}² − {n(a)}²)/(2 · {n(b)} · {n(c)}).
                    Taking the inverse cosine gives A ≈ {n(A, 1)}°.</>
                    : <>a = √({n(b)}² + {n(c)}² − 2 · {n(b)} · {n(c)} cos({n(A)}°)) ≈ {n(a, 1)} cm.</>}</p>
            </>}
        </WorkedAnswer>}
    </ExerciseCard>;
}
