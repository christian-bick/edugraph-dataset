import type {PythagoreanLengthProblem} from '../../../types/problems.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {GeometryExercise} from './grade-08-geometry-layout.tsx';
import {MotionDiagram} from './plane-motion-rendering.tsx';

type LengthTask = 'hypotenuse' | 'leg' | 'coordinate';
const radical = (square: number) => Number.isInteger(Math.sqrt(square)) ? String(Math.sqrt(square)) : `√${square}`;

function SpatialTriangle() {
    return <svg viewBox="0 0 640 280" className="w-full rounded-xl border border-slate-200 bg-slate-50"
        role="img" aria-label="Room with a floor diagonal and a perpendicular vertical edge">
        <path d="M75 232 L360 232 L555 175 L270 175 Z M75 232 L75 92 L270 35 L555 35 L555 175 M75 92 L360 92 L555 35 M360 92 L360 232 M270 35 L270 175"
            fill="none" stroke="#64748b" strokeWidth="2"/>
        <path d="M75 232 L555 175 L555 35 Z" fill="#dbeafe" fillOpacity=".65" stroke="#1d4ed8" strokeWidth="3"/>
        <path d="M538 177 L538 160 L555 158" fill="none" stroke="#1d4ed8" strokeWidth="2"/>
        <text x="260" y="198" fontSize="18" fontWeight="bold">f</text>
        <text x="573" y="106" fontSize="18" fontWeight="bold">h</text>
        <text x="315" y="122" fontSize="18" fontWeight="bold">d</text>
    </svg>;
}

function PlanarTriangle() {
    return <svg viewBox="0 0 640 260" className="w-full rounded-xl border border-slate-200 bg-slate-50"
        role="img" aria-label="Right triangle with its horizontal leg, vertical leg and hypotenuse marked">
        <path d="M135 210 L490 210 L490 47 Z" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="4"/>
        <path d="M465 210 L465 185 L490 185" fill="none" stroke="#1d4ed8" strokeWidth="2"/>
        <text x="304" y="239" fontSize="20" fontWeight="bold">a</text>
        <text x="506" y="140" fontSize="20" fontWeight="bold">h</text>
        <text x="285" y="113" fontSize="20" fontWeight="bold">d</text>
    </svg>;
}

export function PythagoreanLengthExercise({data, answer, task, story = false}: {
    data: PythagoreanLengthProblem;
    answer: boolean;
    task: LengthTask;
    story?: boolean;
}) {
    const {context, firstLeg, secondLeg, start, end, floorEdges, hypotenuseSquared} = data;
    if (data.kind !== 'pythagorean-length-relations' || (task === 'coordinate') !== (context === 'coordinate')
        || !(firstLeg > 0) || !(secondLeg > 0) || hypotenuseSquared !== firstLeg ** 2 + secondLeg ** 2) {
        throw new ViewValidationError('pythagorean-length-relations', 'Expected a coherent right-triangle model for the requested task.');
    }

    if (task === 'coordinate') {
        const plot = [start, [end[0], start[1]], end] as const;
        return <GeometryExercise prompt={`Find the straight-line distance from A (${start.join(', ')}) to C (${end.join(', ')}). Use the perpendicular changes in x and y.`}
            solution={answer && <p>Δx = {firstLeg}, Δy = {secondLeg}. The distance is
                {' '}{`√(${firstLeg}² + ${secondLeg}²) = ${radical(hypotenuseSquared)} units.`}</p>}>
            <div className="mx-auto w-96"><MotionDiagram
                points={answer ? plot : [start, end]} unit={9} shape={answer ? 'polygon' : 'segment'}
                label={answer ? 'Coordinates with perpendicular displacements' : 'The two coordinate points'}
                names={answer ? ['A', 'B', 'C'] : ['A', 'C']}/></div>
        </GeometryExercise>;
    }
    const solid = context === 'space';
    const inverse = task === 'leg';
    const prompt = story
        ? solid
            ? `A room has a ${floorEdges[0]} m by ${floorEdges[1]} m rectangular floor. A cable runs from a floor corner to the ceiling corner above the diagonally opposite floor corner. ${inverse ? `The cable is ${radical(hypotenuseSquared)} m long. How tall is the wall?` : `The wall is ${secondLeg} m tall. How long is the cable?`}`
            : `A rigid brace runs from the foot of a horizontal beam to the top of a perpendicular support. The beam is ${firstLeg} m long. ${inverse ? `The brace is ${radical(hypotenuseSquared)} m long. How tall is the support?` : `The support is ${secondLeg} m tall. How long is the brace?`}`
        : solid
            ? `The floor has sides ${floorEdges[0]} m and ${floorEdges[1]} m. Find ${inverse ? 'the vertical height h' : 'the space diagonal d'} using two right triangles.`
            : `Use the Pythagorean theorem to find ${inverse ? 'the missing leg h' : 'the hypotenuse d'}.`;
    return <GeometryExercise prompt={prompt} solution={answer && <>
        {solid && <p>{`Floor diagonal = √(${floorEdges[0]}² + ${floorEdges[1]}²) = ${firstLeg} m.`}</p>}
        <p>{inverse
            ? `h = √(${hypotenuseSquared} − ${firstLeg}²) = ${secondLeg} m.`
            : `d = √(${firstLeg}² + ${secondLeg}²) = ${radical(hypotenuseSquared)} m.`}</p>
        <p>Use the positive root because the unknown is a length.</p>
    </>}>
        {solid ? <SpatialTriangle/> : <PlanarTriangle/>}
        {solid && <p className="text-sm text-slate-600">The floor diagonal f and vertical height h are perpendicular. Segment d is the space diagonal.</p>}
        {!story && <p className="text-base font-semibold">
            {!solid && `Horizontal leg a = ${firstLeg} m. `}
            {inverse ? `Diagonal d = ${radical(hypotenuseSquared)} m.` : `Height h = ${secondLeg} m.`}
        </p>}
    </GeometryExercise>;
}
