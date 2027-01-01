import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isPlaneLinePositionProof} from '../../../../types/plane-line-position-proof.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {LinePositionDiagram} from './diagram.tsx';
import {LinePositionArgumentViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'line-position-argument';
type Payload = ViewRenderPayload<typeof VIEW_ID>;
const names = {corresponding: 'corresponding', alternate: 'alternate interior', 'same-side': 'same-side interior'} as const;

export function LinePositionArgumentCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    const proof = data?.linePosition;
    if (data?.kind !== 'plane-angle-theorem-relations' || !isPlaneLinePositionProof(proof) ||
        data.theorem !== (proof.kind === 'parallel' ? 'parallel-transversal' : 'perpendicular-lines')) {
        throw new ViewValidationError(VIEW_ID, 'Expected valid angle givens for a line-position proof.');
    }
    const parallel = proof.kind === 'parallel';
    const beta = parallel && proof.pair === 'same-side' ? 180 - proof.acute : parallel ? proof.acute : 0;
    return <ExerciseCard title="Justify the position of two lines">
        <p>{parallel ? `The transversal cuts lines r and s. The marked angles are α = ${proof.acute}° and β = ${beta}°.`
            : 'Lines r and s intersect. The marked adjacent angles satisfy α = β.'}</p>
        <LinePositionDiagram proof={proof} answer={isSolutionView} />
        <p>{parallel ? 'Use the marked angles to decide whether r and s are parallel. Name the angle relationship that justifies your conclusion.'
            : 'Explain why the equal angles make r and s perpendicular.'}</p>
        {isSolutionView && <WorkedAnswer>
            {parallel
                ? <p data-role="line-position-proof">The marked angles are {names[proof.pair]} angles.
                    {' '}{proof.pair === 'same-side' ? `${proof.acute}° + ${beta}° = 180°.` : `Both measure ${proof.acute}°.`}
                    {' '}By the converse of the {names[proof.pair]} angle theorem, r and s are parallel.</p>
                : <p data-role="line-position-proof">α and β are a linear pair along line r, so α + β = 180°.
                    Because α = β, each measures 90°. The lines meet at a right angle, so r and s are perpendicular.</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(LinePositionArgumentViewSchema, LinePositionArgumentCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
