import {isRightTriangleRatioIdentity, type ExactTriangleSide, type RightTriangleRatioProblem} from '../../../../types/right-triangle-ratio-problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';

const length = ({coefficient, radicand}: ExactTriangleSide) => coefficient * Math.sqrt(radicand);

function RatioProofDiagram({data}: {data: RightTriangleRatioProblem}) {
    const adjacent = length(data.adjacent), opposite = length(data.opposite);
    const scale = Math.min(179 / adjacent, 102 / opposite);
    const base = adjacent * scale, height = opposite * scale;
    const left = 128 - base / 2, right = 128 + base / 2, bottom = 131, top = bottom - height;
    const theta = Math.atan2(height, base);
    const arc = `M ${left + 20} ${bottom} A 20 20 0 0 0 ${left + 20 * Math.cos(theta)} ${bottom - 20 * Math.sin(theta)}`;
    return <svg viewBox="0 0 256 154" role="img" aria-label="Right triangle with angle θ, opposite leg a, adjacent leg b and hypotenuse h"
        className="mx-auto w-full max-w-[330px]">
        <polygon points={`${left},${bottom} ${right},${bottom} ${right},${top}`} fill="#eff6ff" stroke="#1e3a8a" strokeWidth="2" />
        <path d={`M ${right - 9} ${bottom} v -9 h 9`} fill="none" stroke="#047857" strokeWidth="2" />
        <path d={arc} fill="none" stroke="#b45309" strokeWidth="2" />
        <g fill="#172554" fontSize="14" fontWeight="bold" textAnchor="middle">
            <text x={left + 31 * Math.cos(theta / 2)} y={bottom - 31 * Math.sin(theta / 2) + 4}>θ</text>
            <text x={(left + right) / 2} y={bottom + 17}>b</text>
            <text x={right + 12} y={(top + bottom) / 2 + 5}>a</text>
            <text x={(left + right) / 2 - 7} y={(top + bottom) / 2 - 8}>h</text>
        </g>
    </svg>;
}

export function RightTriangleRatioIdentityProof({data, answer}: {data: RightTriangleRatioProblem; answer: boolean}) {
    if (!isRightTriangleRatioIdentity(data)) {
        throw new ViewValidationError('euclidean-theorem-proof', 'Expected the three side ratios for the same acute angle in a right triangle.');
    }
    return <ExerciseCard title="Prove the tangent quotient identity">
        <p>Let θ be any acute angle of a nondegenerate right triangle. Relative to θ, let a be the opposite leg,
            b the adjacent leg and h the hypotenuse.</p>
        <RatioProofDiagram data={data} />
        <p>Use the three side ratios at θ to prove that sin θ ÷ cos θ = tan θ. Justify the division and cancellation.</p>
        {answer && <WorkedAnswer>
            <p>For the same angle θ, sin θ = a/h, cos θ = b/h and tan θ = a/b.</p>
            <p>The sides b and h are positive, so b/h is nonzero and the quotient is defined.</p>
            <p className="font-serif text-xl">sin θ ÷ cos θ = (a/h) ÷ (b/h) = (a/h) · (h/b) = a/b = tan θ.</p>
            <p>The common nonzero hypotenuse cancels. The argument uses only the side ratios for an arbitrary acute angle in a right triangle.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
