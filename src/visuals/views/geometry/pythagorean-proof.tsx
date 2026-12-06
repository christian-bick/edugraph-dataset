import type {PythagoreanProofProblem} from '../../../types/problems.ts';
import {GeometryExercise} from './geometry-exercise-layout.tsx';
import {ViewValidationError} from '../../helpers/validation.ts';

const colors = ['#93c5fd', '#99f6e4', '#fcd34d', '#ddd6fe'];

function RearrangedSquares({a, b}: {a: number; b: number}) {
    const side = a + b;
    const first = [
        `0,0 ${a},0 0,${b}`,
        `${a},0 ${side},0 ${side},${a}`,
        `${side},${a} ${side},${side} ${b},${side}`,
        `${b},${side} 0,${side} 0,${b}`
    ];
    const second = [
        `${a},0 ${side},0 ${side},${a}`,
        `${a},0 ${a},${a} ${side},${a}`,
        `0,${a} ${a},${a} ${a},${side}`,
        `0,${a} 0,${side} ${a},${side}`
    ];
    const group = (triangles: string[], offset: number, labels: readonly (readonly [string, number, number])[]) =>
        <g transform={`translate(${offset} 22) scale(${250 / side})`}>
            <rect width={side} height={side} fill="#f1f5f9" stroke="#334155" strokeWidth={side / 115}/>
            {triangles.map((triangle, index) => <polygon key={triangle} points={triangle}
                fill={colors[index]} stroke="#334155" strokeWidth={side / 115}/>)}
            {labels.map(([label, x, y]) => <text key={label} x={x} y={y} textAnchor="middle"
                fontSize={side / 13} fontWeight="bold">{label}</text>)}
        </g>;
    return <svg viewBox="0 0 640 300" role="img" aria-label="Four congruent right triangles tile each square, leaving spaces labeled a squared, b squared and c squared"
        className="w-full rounded-xl bg-slate-50">
        {group(first, 42, [['c²', side / 2, side / 2]])}
        {group(second, 348, [['a²', a / 2, a / 2], ['b²', a + b / 2, a + b / 2]])}
    </svg>;
}

function ConverseDiagram({a, b}: {a: number; b: number}) {
    const height = 55 + 100 * b / (a + b);
    const top = 160 - height;
    return <svg viewBox="0 0 640 210" role="img" aria-label="Original triangle and constructed right triangle with matching side labels"
        className="w-full rounded-xl bg-slate-50">
        <path d={`M90 160H244L90 ${top}Z M408 160H562L408 ${top}Z`} fill="#dbeafe" stroke="#1d4ed8" strokeWidth="3"/>
        <path d="M426 160V142H408" fill="none" stroke="#1d4ed8" strokeWidth="2"/>
        <g fontWeight="bold" fontSize="18">
            <text x="156" y="183">a</text><text x="68" y={160 - height / 2}>b</text><text x="176" y={152 - height / 2}>c</text>
            <text x="474" y="183">a</text><text x="386" y={160 - height / 2}>b</text><text x="494" y={152 - height / 2}>c′</text>
        </g>
    </svg>;
}

export function PythagoreanProof({data, answer}: {data: PythagoreanProofProblem; answer: boolean}) {
    if (data.kind !== 'pythagorean-proof-relations' || data.firstLeg <= 0 || data.secondLeg <= 0) {
        throw new ViewValidationError('pythagorean-proof-explanation', 'Expected a positive pair of leg lengths and a proof direction.');
    }
    if (data.direction === 'converse') {
        return <GeometryExercise prompt="A triangle has side lengths a, b and c, with a² + b² = c². Use the constructed right triangle to explain why the original angle opposite c must be right."
            solution={answer && <p>Construct a right triangle with legs a and b. Its hypotenuse c′ satisfies c′² = a² + b² = c². Both lengths are positive, so c′ = c. All three sides match the given triangle. SSS congruence thus transfers the right angle to the angle opposite c.</p>}>
            <ConverseDiagram a={data.firstLeg} b={data.secondLeg}/>
        </GeometryExercise>;
    }
    return <GeometryExercise prompt="Each outer square has side a + b and contains the same four right triangles with legs a and b and hypotenuse c. Explain how the rearrangement proves a² + b² = c² for arbitrary positive a and b."
        solution={answer && <p>The equal outer areas each lose four triangles of equal area. In the first picture the leftover is a square with side c. Its angles are right because the two acute angles of a right triangle are complementary. In the second picture the leftover squares have sides a and b. Their equal leftover areas give c² = a² + b².</p>}>
        <RearrangedSquares a={data.firstLeg} b={data.secondLeg}/>
    </GeometryExercise>;
}
