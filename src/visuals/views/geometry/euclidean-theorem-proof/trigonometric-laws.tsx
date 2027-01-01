import type {TriangleTrigonometricProblem} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {ProofDiagram} from '../euclidean-proof-diagram.tsx';

const claims = {sines: 'the Law of Sines, a/sin A = b/sin B = c/sin C', cosines: 'the Law of Cosines, a² = b² + c² − 2bc cos A',
    area: 'the area formula K = ½bc sin A'};
export function TrigonometricLawProof({data, answer}: {data: TriangleTrigonometricProblem; answer: boolean}) {
    if (!Object.hasOwn(claims, data.law) || !Array.isArray(data.vertices) || data.vertices.length !== 3
        || ![...data.vertices, data.altitudeFoot].every(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite))) {
        throw new ViewValidationError('euclidean-theorem-proof', 'Expected triangle vertices and their altitude projection.');
    }
    const [A, B, C] = data.vertices, H = data.altitudeFoot;
    if (A[0] !== 0 || A[1] !== 0 || B[0] <= 0 || B[1] !== 0 || C[1] <= 0 || H[0] !== C[0] || H[1] !== 0) {
        throw new ViewValidationError('euclidean-theorem-proof', 'Expected a nondegenerate triangle and its perpendicular altitude.');
    }
    const end = H[0] === A[0] ? 'A' : H[0] === B[0] ? 'B' : undefined;
    const extension = H[0] < A[0] ? 'A' : H[0] > B[0] ? 'B' : undefined;
    return <ExerciseCard title={data.law === 'sines' ? 'Prove the Law of Sines' : data.law === 'cosines' ? 'Prove the Law of Cosines' : 'Prove the sine area formula'}>
        <p>Let ABC be any nondegenerate triangle. Its side lengths a, b and c are opposite A, B and C respectively.</p>
        <ProofDiagram points={end ? {A, B, C} : {A, B, C, H}} outline={['A', 'B', 'C']} label="Triangle ABC and the altitude from C to line AB"
            auxiliary={end ? [] : extension ? [['C', 'H'], [extension, 'H']] : [['C', 'H']]}/>
        <p>Let H be the foot of the perpendicular from C to line AB.{end && ` In the diagram H coincides with ${end}.`}
            {' '}Write a direct proof of {claims[data.law]}. Explain why the argument also works when an angle is obtuse.</p>
        {answer && <WorkedAnswer>{data.law === 'cosines' ? <>
            <p>Choose A as the origin, direct the positive x-axis from A to B, and point the positive y-axis toward the side of line AB containing C.
                The signed projection of AC onto the x-axis is b cos A and its y-component is b sin A. Thus B = (c, 0) and C = (b cos A, b sin A).</p>
            <p>The squared distance BC² is the sum of the squares of its horizontal and vertical components by the Pythagorean theorem.</p>
            <p>a² = (c − b cos A)² + (b sin A)² = c² − 2bc cos A + b²(cos² A + sin² A) = b² + c² − 2bc cos A.</p>
            <p>When A is obtuse its projection is negative, so H is on the extension beyond A. The same signed coordinates give the positive correction −2bc cos A. Relabeling the vertices gives the other two forms.</p>
        </> : <>
            <p>Write h = CH. When A is acute the right triangle at H gives h = b sin A. For obtuse A, use the acute exterior angle 180° − A. Its sine equals sin A, so the same height formula holds. For A = 90°, h = b.</p>
            {data.law === 'sines' ? <>
                <p>At B the same argument gives h = a sin B, including an exterior foot or a right angle. Equating the two expressions gives b sin A = a sin B.</p>
                <p>The sines are positive in a nondegenerate triangle, so a/sin A = b/sin B. Relabel the vertices cyclically and repeat with the altitude from A to BC to get b/sin B = c/sin C. Therefore a/sin A = b/sin B = c/sin C.</p>
            </> : <p>The base AB has length c, so K = ½ch = ½bc sin A.</p>}
        </>}</WorkedAnswer>}
    </ExerciseCard>;
}
