import type {PlaneAngleTheoremProblem} from '../../../types/problems.ts';
import {GeometryExercise} from './grade-08-geometry-layout.tsx';
import {ViewValidationError} from '../../helpers/validation.ts';

function ParallelTransversal({pair}: {pair: PlaneAngleTheoremProblem['transversalAngles']}) {
    const upperLabel = pair === 'corresponding' ? [340, 60] : [341, 108];
    const lowerLabel = pair === 'alternate' ? [187, 170] : pair === 'same-side' ? [267, 171] : [260, 183];
    return <svg viewBox="0 0 640 260" role="img" aria-label="Two parallel lines cut by one transversal" className="w-full rounded-xl bg-slate-50">
        <path d="M75 70H565 M75 190H565" stroke="#1d4ed8" strokeWidth="3"/>
        <path d="m475 63 12 7-12 7 m0 106 12 7-12 7" fill="none" stroke="#1d4ed8" strokeWidth="2"/>
        <path d="M191 248 L346 16" stroke="#0f766e" strokeWidth="3"/>
        <text x={upperLabel[0]} y={upperLabel[1]} fontSize="22" fontWeight="bold">α</text>
        <text x={lowerLabel[0]} y={lowerLabel[1]} fontSize="22" fontWeight="bold">β</text>
    </svg>;
}

function TriangleArgumentDiagram({data}: {data: PlaneAngleTheoremProblem}) {
    const apex = data.triangle[2];
    const ay = 213 - 26 * apex[1];
    const ax = 130 + 38 * apex[0];
    const large = data.theorem === 'aa';
    const vertices = `130,213 434,213 ${ax},${ay}`;
    const aaTriangle = (start: number, unit: number, fill: string, stroke: string) => {
        const baseY = 218, end = start + unit * data.triangle[1][0];
        const topX = start + apex[0] * unit, topY = baseY - apex[1] * unit;
        return <g>
            <polygon points={`${start},${baseY} ${end},${baseY} ${topX},${topY}`} fill={fill} stroke={stroke} strokeWidth="3"/>
            <circle cx={start} cy={baseY} r="4" fill={stroke}/>
            <circle cx={end} cy={baseY} r="4" fill={stroke}/>
            <text x={start} y={baseY + 25} textAnchor="middle" fontWeight="bold" fontSize="21">α</text>
            <text x={end} y={baseY + 25} textAnchor="middle" fontWeight="bold" fontSize="21">β</text>
        </g>;
    };
    return <svg viewBox="0 0 640 260" role="img"
        aria-label={large ? 'Two triangles with corresponding pairs of angles marked' : 'Triangle and the indicated parallel construction or extension'}
        className="w-full rounded-xl bg-slate-50">
        {large ? <>
            {aaTriangle(95, 16, '#dbeafe', '#1d4ed8')}
            {aaTriangle(314, 16 * data.dilation, '#ccfbf1', '#0f766e')}
        </> : <>
            <polygon points={vertices} fill="#dbeafe" stroke="#1d4ed8" strokeWidth="3"/>
            {data.theorem === 'angle-sum'
                ? <path d={`M60 ${ay}H580 m-85 -7 12 7-12 7 m-246 ${206 - ay} 12 7-12 7`} stroke="#0f766e" strokeWidth="2" fill="none"/>
                : <path d="M434 213H566" stroke="#0f766e" strokeWidth="2" strokeDasharray="5 3"/>}
            <g fontSize="18" fontWeight="bold">
                <text x="115" y="203">A</text><text x="446" y="238">B</text><text x={ax - 3} y={ay - 13}>C</text>
                {data.theorem === 'exterior-angle' && <text x="481" y="205">D</text>}
            </g>
        </>}
    </svg>;
}

export function PlaneAngleArgument({data, answer}: {data: PlaneAngleTheoremProblem; answer: boolean}) {
    if (data.kind !== 'plane-angle-theorem-relations' || !data.triangle || data.triangle.length !== 3) {
        throw new ViewValidationError('plane-angle-informal-argument', 'Expected a plane angle construction with three triangle vertices.');
    }

    const prompts = {
        'angle-sum': 'The line through C is parallel to AB. Explain why the three interior angles of the triangle add to 180°.',
        'exterior-angle': 'AB extends through B to D. Explain why the exterior angle CBD equals the sum of the interior angles at A and C.',
        'parallel-transversal': `The blue lines are parallel. Explain the relationship between the indicated ${data.transversalAngles === 'alternate' ? 'alternate interior' : data.transversalAngles === 'same-side' ? 'same-side interior' : 'corresponding'} angles α and β.`,
        aa: 'The two indicated pairs of corresponding angles agree. Explain why the two triangles must be similar.'
    };
    const parallelAnswer = data.transversalAngles === 'corresponding'
        ? 'The transversal has the same direction at both intersections, and the parallel lines share a direction. The two angles formed in the same relative position are equal.'
        : data.transversalAngles === 'alternate'
            ? 'The angle corresponding to α at the second intersection is vertically opposite β. Corresponding angles and vertically opposite angles are equal, so α = β.'
            : 'The angle corresponding to α at the second intersection is adjacent to β on a straight line. They are supplementary, so α + β = 180°.';
    const responses = {
        'angle-sum': 'Treat AC and BC as transversals of the parallel lines. The angles at A and B equal the alternate interior angles on the line through C. Those angles together with angle ACB fill the straight angle at C, which measures 180°.',
        'exterior-angle': 'The interior angle at B and exterior angle CBD fill a straight angle. Subtract the interior angle at B from 180°. By the interior-angle sum of the triangle, what remains is the sum of the two remote interior angles at A and C.',
        'parallel-transversal': parallelAnswer,
        aa: 'Dilate one triangle so the side between its two marked angles has the same length as the corresponding side in the other triangle. Align the equal sides by a rigid motion. The equal endpoint angles determine the same two rays, whose intersection fixes the third vertex. The scaled triangle is therefore congruent to the other one.'
    };
    return <GeometryExercise prompt={prompts[data.theorem]} solution={answer && <p>{responses[data.theorem]}</p>}>
        {data.theorem === 'parallel-transversal' ? <ParallelTransversal pair={data.transversalAngles}/> : <TriangleArgumentDiagram data={data}/>}
    </GeometryExercise>;
}
