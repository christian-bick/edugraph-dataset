import type {PlaneAngleTheoremProblem} from '../../../../types/problems.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {ProofDiagram} from '../euclidean-proof-diagram.tsx';

export function ParallelAngleProof({data, answer}: {data: PlaneAngleTheoremProblem; answer: boolean}) {
    if (data.theorem === 'angle-sum') {
        const [A, B, C] = data.triangle;
        return <ExerciseCard title="Prove the triangle angle sum">
            <p>Let ABC be any nondegenerate triangle.</p><ProofDiagram points={{A, B, C}} outline={['A', 'B', 'C']} label="Triangle ABC"/>
            <p>Draw a line through C parallel to AB. Use it to write a direct proof that the three interior angles sum to 180°. Justify the angle equalities.</p>
            {answer && <WorkedAnswer><p>Draw the parallel line through C. The ray parallel to BA and ray CA enclose an angle equal to ∠BAC by alternate interior angles. Ray CB and the ray parallel to AB enclose an angle equal to ∠ABC for the same reason.</p>
                <p>These two angles and ∠ACB are adjacent at C and together form a straight angle. Substitution gives ∠BAC + ∠ACB + ∠ABC = 180°.</p></WorkedAnswer>}
        </ExerciseCard>;
    }
    return <ExerciseCard title="Prove two angle relationships for parallel lines">
        <p>A transversal crosses two distinct parallel lines at P and Q. In the diagram α and β are corresponding angles, while γ and β are alternate interior angles.</p>
        <svg viewBox="0 0 230 130" width="230" height="130" role="img" aria-label="Parallel lines cut at P and Q. Alpha and beta correspond. Gamma and beta are alternate interior angles.">
            <path d="M12 38H221 M12 92H221" stroke="#1e3a8a" strokeWidth="2"/><path d="M53 119L126 10" stroke="#047857" strokeWidth="2"/>
            <g fontSize="14" fill="#172554"><text x="89" y="29">P</text><text x="113" y="32">α</text><text x="84" y="54">γ</text>
                <text x="50" y="86">Q</text><text x="78" y="87">β</text></g>
        </svg>
        <p>Write a direct proof of both α = β and γ = β for any such lines. Identify the rigid motion, postulate or earlier theorem that gives the first equality.</p>
        {answer && <WorkedAnswer><p>Translate by the vector from P to Q. The upper parallel line maps to the parallel line through Q. The transversal maps to itself because the translation runs along it. Each ray maps to the ray in the same direction. The translation therefore takes α to β and preserves angle measure, so α = β.</p>
            <p>At P, γ is vertically opposite α. Vertical angles have equal measures, giving γ = α = β.</p></WorkedAnswer>}
    </ExerciseCard>;
}
