import {isCircleSimilarity, isCircleTheorem, type CircleSimilarityProblem, type CircleTheoremProblem} from '../../../types/circle-theorem-problems.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {CircleTheoremDiagram} from './circle-theorem-diagram.tsx';

export function CircleSimilarityProof({data, answer}: {data: CircleSimilarityProblem; answer: boolean}) {
    if (!isCircleSimilarity(data)) throw new ViewValidationError('euclidean-theorem-proof', 'Expected two positive radii and an invertible similarity.');
    const xs = data.centers.map(c => c[0]), ys = data.centers.map(c => c[1]);
    const lowX = Math.min(...xs.map((x, i) => x - data.radii[i]!)), highX = Math.max(...xs.map((x, i) => x + data.radii[i]!));
    const lowY = Math.min(...ys.map((y, i) => y - data.radii[i]!)), highY = Math.max(...ys.map((y, i) => y + data.radii[i]!));
    const scale = Math.min(290 / (highX - lowX), 112 / (highY - lowY));
    return <ExerciseCard title="Prove that all circles are similar">
        <p>Let one circle have center P and positive radius r, and a second have center Q and positive radius s.</p>
        <svg viewBox="0 0 345 145" width="345" height="145" role="img" aria-label="Circles with centers P and Q and respective radii r and s">
            {data.radii.map((radius, i) => {const x = 172 + scale * (xs[i]! - (lowX + highX) / 2), y = 73 - scale * (ys[i]! - (lowY + highY) / 2), size = scale * radius;
                return <g key={i}><circle cx={x} cy={y} r={size} fill="none" stroke={i ? '#047857' : '#1e3a8a'} strokeWidth="2"/>
                    <line x1={x} y1={y} x2={x + (i ? size : -size)} y2={y} stroke="#475569" strokeWidth="2"/><circle cx={x} cy={y} r="2.5"/>
                    <text x={x - 4} y={y + 16} fontSize="14">{i ? 'Q' : 'P'}</text><text x={x + (i ? size : -size) / 2} y={y - 5} fontSize="14">{i ? 's' : 'r'}</text></g>;})}
        </svg>
        <p>Write a direct proof that a translation followed by a dilation sends the entire first circle onto the second. Justify both inclusion and coverage.</p>
        {answer && <WorkedAnswer><p>Translate by the vector Q − P so that P moves to Q. Dilate about Q by the positive factor s/r. The resulting map sends any point X to F(X) = Q + (s/r)(X − P).</p>
            <p>If X lies on the first circle, its distance from P is r. The distance from F(X) to Q is (s/r)r = s, so F(X) lies on the second circle.</p>
            <p>Conversely, take any point Y on the second circle and set X = P + (r/s)(Y − Q). Its distance from P is (r/s)s = r, and substitution gives F(X) = Y. Every point on the second circle is reached. The translation and dilation form a similarity, so the two arbitrary circles are similar.</p></WorkedAnswer>}
    </ExerciseCard>;
}
const texts = {
    'chord-radius': ['A chord and a radius','The marked angle at M is right. Identify the chord and the perpendicular radius. Describe the equal segments and explain what happens at M.',
        'AB is a chord, and the radius OP crosses it perpendicularly at M. OA = OB because they are radii. Right triangles OMA and OMB share OM and have equal hypotenuses, so they are congruent. Thus AM = MB and M bisects AB.'],
    'central-inscribed': ['Central and inscribed angles','The marked central angle and ∠ACB intercept the highlighted arc. Identify that arc and describe how the two angle measures are related.', ''],
    'circumscribed': ['Two tangents and their contact points','From the exterior point T, two tangents touch the circle. Name their points of contact, identify the corresponding radii, and relate ∠ATB to the central angle and ∠ACB.',
        'The rays TA and TB touch at A and B. The radii OA and OB are perpendicular to their tangents. In quadrilateral OATB, those right angles leave ∠ATB + minor ∠AOB = 180°. The inscribed angle ∠ACB intercepts the same minor arc AB, so minor ∠AOB = 2∠ACB and ∠ATB = 180° − 2∠ACB.'],
    'diameter-angle': ['An angle across a diameter','Which chord passes through the center? Identify the angle it subtends at C and explain its measure.',
        'AB passes through O, so AB is a diameter. The point C lies on the circle. The intercepted arc AB away from C is a semicircle (180°). Thus ∠ACB measures half of 180°, or 90°.'],
    'radius-tangent': ['The tangent and its contact radius','The solid line through A touches the circle there. Which drawn radius is perpendicular to it? Explain using the point of contact and distinguish the dashed secant.',
        'The tangent touches at A, so the radius OA ending there is perpendicular to the tangent. OB ends at a different point. The dashed line through A and B meets the circle twice, so it is a secant.'],
    'cyclic-quadrilateral': ['Angles in a cyclic quadrilateral','Name the two pairs of opposite angles in the cyclic quadrilateral and describe the relationship between their measures.',
        'Angles A and C are opposite, as are B and D. Each opposite pair intercepts arcs that together form the whole circle. Their measures are half those arcs, so each pair sums to 180°.']
} as const;
export function CircleRelationshipDescription({data, answer}: {data: CircleTheoremProblem; answer: boolean}) {
    if (!isCircleTheorem(data)) throw new ViewValidationError('circle-relationship-description', 'Expected valid circle relationship evidence.');
    const [title, prompt, response] = texts[data.relation];
    return <ExerciseCard title={title}><p>O is the center of the circle.</p><CircleTheoremDiagram data={data} answer={answer}/><p>{prompt}</p>
        {answer && <WorkedAnswer>{data.relation === 'central-inscribed' ? <p>The intercepted arc is the {data.arc.kind} arc AB that does not contain C.
            {' '}Its central angle is the {data.arc.kind === 'major' ? 'reflex' : 'minor'} angle from OA to OB. The inscribed angle ∠ACB has half its measure.</p> : <p>{response}</p>}</WorkedAnswer>}</ExerciseCard>;
}
export function CyclicQuadrilateralProof({data, answer}: {data: CircleTheoremProblem; answer: boolean}) {
    if (!isCircleTheorem(data)) throw new ViewValidationError('euclidean-theorem-proof', 'Expected four distinct vertices in circular order.');
    return <ExerciseCard title="Prove the cyclic-quadrilateral angle theorem"><p>Let A, B, C and D be any four distinct points in circular order on a circle.</p>
        <CircleTheoremDiagram data={data} cyclic/>
        <p>Write a direct proof that both pairs of opposite angles of ABCD are supplementary. Explain which arcs the inscribed angles intercept.</p>
        {answer && <WorkedAnswer><p>Angle ABC intercepts arc ADC, and angle ADC intercepts arc ABC. Those arcs make up one full turn. By the inscribed angle theorem, ∠ABC + ∠ADC is half the sum of their arc measures, so it equals ½ · 360° = 180°.</p>
            <p>Likewise, ∠BAD intercepts arc BCD, and ∠BCD intercepts arc BAD. These complementary arcs also cover the whole circle, giving ∠BAD + ∠BCD = 180°. Both conclusions hold for every quadrilateral with vertices in the given circular order.</p></WorkedAnswer>}</ExerciseCard>;
}
