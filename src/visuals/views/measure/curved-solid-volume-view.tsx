import type {CurvedSolidVolumeProblem} from '../../../types/problems.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {GeometryExercise} from '../geometry/grade-08-geometry-layout.tsx';

const formulas = {cone: 'V = πr²h / 3', cylinder: 'V = πr²h', sphere: 'V = 4πr³ / 3'};
const solids = {cone: 'cone', cylinder: 'cylinder', sphere: 'sphere'};
type VolumeMode = 'recall' | 'execution' | 'inversion';

function SolidDiagram({data, radial, height, diameter}: {
    data: CurvedSolidVolumeProblem;
    radial: string;
    height: string;
    diameter: boolean;
}) {
    const ox = data.offset / data.radius * 76;
    const radius = data.solid === 'sphere' ? 100 : 135;
    const x = 306, y = data.solid === 'sphere' ? 135 : 231;
    const top = 41;
    const radialLabelY = data.solid === 'sphere' ? y + 22 : y + 52;
    return <svg viewBox={data.solid === 'sphere' ? '0 0 640 280' : '0 0 640 310'} className="w-full rounded-xl border border-slate-200 bg-slate-50"
        role="img" aria-label={`Schematic ${data.solid} with ${diameter ? 'diameter' : 'radius'}${data.height === null ? '' : ' and perpendicular height'} marked`}>
        {data.solid === 'sphere' ? <>
            <circle cx={x} cy={y} r={radius} fill="#dbeafe" stroke="#1d4ed8" strokeWidth="3"/>
            <ellipse cx={x} cy={y} rx={radius} ry="30" fill="none" stroke="#64748b" strokeDasharray="5 4"/>
        </> : <>
            {data.solid === 'cylinder'
                ? <>
                    <path d={`M${x - radius} ${y} L${x + ox - radius} ${top} H${x + ox + radius} L${x + radius} ${y} Z`}
                        fill="#dbeafe" stroke="#1d4ed8" strokeWidth="3"/>
                    <ellipse cx={x + ox} cy={top} rx={radius} ry="24" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="3"/>
                </>
                : <path d={`M${x - radius} ${y} L${x + ox} ${top} L${x + radius} ${y} Z`} fill="#dbeafe" stroke="#1d4ed8" strokeWidth="3"/>}
            <ellipse cx={x} cy={y} rx={radius} ry="24" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="3"/>
            <path d={`M${x + ox} ${top}V${y} h-14 v-14 h14`} fill="none" stroke="#0f766e" strokeWidth="2.5" strokeDasharray="5 3"/>
            <text x={x + ox + 9} y={(top + y) / 2} fontSize="18" fontWeight="bold" fill="#0f766e">{height}</text>
        </>}
        <path d={`M${diameter ? x - radius : x} ${y}H${x + radius}`} stroke="#b45309" strokeWidth="2.5"/>
        <circle cx={x} cy={y} r="3" fill="#334155"/>
        <text x={x + (diameter ? 0 : radius / 2)} y={radialLabelY} textAnchor="middle" fontSize="18" fontWeight="bold" fill="#92400e">{radial}</text>
    </svg>;
}

export function CurvedSolidVolumeView({data, answer, mode, story = false}: {
    data: CurvedSolidVolumeProblem;
    answer: boolean;
    mode: VolumeMode;
    story?: boolean;
}) {
    const {solid, radius, height, volumePiNumerator, volumePiDenominator, givenDiameter} = data;
    const raw = height === null ? 4 * radius ** 3 : radius ** 2 * height;
    if (data.kind !== 'curved-solid-volume-relations' || !solids[solid] || radius <= 0
        || (solid === 'sphere' ? height !== null : height === null || height <= 0)
        || volumePiNumerator * (solid === 'cylinder' ? 1 : 3) !== raw * volumePiDenominator) {
        throw new ViewValidationError('curved-solid-volume-relations', 'Expected a solid with an exact volume and valid dimensions.');
    }
    const piVolume = `${volumePiNumerator}π${volumePiDenominator === 1 ? '' : `/${volumePiDenominator}`}`;
    const formula = formulas[solid];
    const radiusGiven = givenDiameter ? `diameter ${2 * radius} cm` : `radius ${radius} cm`;
    const heightGiven = height === null ? '' : ` and perpendicular height ${height} cm`;
    const object = solid === 'cone' ? 'cone-shaped paper cup' : solid === 'cylinder' ? 'cylindrical tank' : 'spherical ornament';
    const recall = mode === 'recall', inverse = mode === 'inversion';
    const prompt = recall ? 'Name the solid and write its volume formula using the labeled dimensions.'
        : inverse
            ? `${story ? `A ${object}` : `The ${solid}`} has volume ${piVolume} cm³${heightGiven}. Find its radius.`
            : story ? `A ${object} has ${radiusGiven}${heightGiven}. What is its volume in cubic centimeters? Give an exact answer in terms of π.`
                : `Calculate the volume of the ${solid}. Give an exact answer in terms of π.`;
    const worked = recall ? <p>{`It is a ${solid}. ${formula}.`}</p>
        : inverse
            ? <><p>{formula}</p><p>{solid === 'sphere'
                ? `Solving for the radius gives r = ∛(3V / 4π) = ${radius} cm.`
                : `Solving for the radius gives r = √(${solid === 'cone' ? '3V' : 'V'} / πh) = ${radius} cm.`}</p></>
            : <>
                <p>{formula}</p>
                {givenDiameter && <p>{`Radius = ${2 * radius} ÷ 2 = ${radius} cm.`}</p>}
                <p>{solid === 'sphere' ? `V = 4π(${radius} cm)³ / 3 = ${piVolume} cm³.`
                    : `V = π(${radius} cm)² × ${height} cm${solid === 'cone' ? ' / 3' : ''} = ${piVolume} cm³.`}</p>
            </>;
    const diameter = givenDiameter && !recall && !inverse;
    const radial = recall ? `r = ${radius} cm`
        : (inverse || story) && !answer ? diameter ? 'd' : 'r'
            : diameter ? `${2 * radius} cm` : `${radius} cm`;
    const heightLabel = recall ? `h = ${height} cm` : story && !answer ? 'h' : `${height} cm`;
    return <GeometryExercise prompt={prompt} solution={answer && worked}>
        <SolidDiagram data={data} radial={radial} height={heightLabel} diameter={diameter}/>
    </GeometryExercise>;
}
