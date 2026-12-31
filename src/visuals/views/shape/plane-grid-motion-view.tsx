import {useId} from 'react';
import type {PlaneCoordinatePair, PlaneGridMotionKind, PlaneGridMotionPolygon, PlaneGridMotionProblem} from '../../../types/geometry-problems.ts';
import {isPlaneGridMotionProblem} from '../../../types/problem-guards/plane-grid-motion.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';

const cell = 14;
const margin = 10;
const outlineColors = {
    source: {fill: '#dbeafe', stroke: '#1e40af'},
    candidate: {fill: '#dbeafe', stroke: '#1e40af'},
    answer: {fill: '#d1fae5', stroke: '#047857'}
} as const;
type OutlineRole = keyof typeof outlineColors;

export function validatePlaneGridMotion(viewId: string, value: unknown): asserts value is PlaneGridMotionProblem {
    validateProblemData(viewId, value, ['kind', 'gridSize', 'motion', 'source', 'reflection', 'rotation', 'translation', 'images']);
    if (!isPlaneGridMotionProblem(value)) {
        throw new ViewValidationError(viewId, 'Expected one asymmetric grid figure and three exact rigid images.');
    }
}

function project([x, y]: PlaneCoordinatePair, gridSize: number): PlaneCoordinatePair {
    return [margin + x * cell, margin + (gridSize - y) * cell];
}

function MotionCue({data, cue}: {data: PlaneGridMotionProblem; cue: PlaneGridMotionKind}) {
    const marker = useId();
    const {gridSize} = data;
    const edge = margin + gridSize * cell;
    if (cue === 'reflection') {
        const {axis, coordinate} = data.reflection;
        const [x, y] = project([coordinate, coordinate], gridSize);
        return axis === 'vertical'
            ? <line x1={x} y1={margin} x2={x} y2={edge} stroke="#5b21b6" strokeWidth="2" strokeDasharray="5 4" data-role="mirror-axis" />
            : <line x1={margin} y1={y} x2={edge} y2={y} stroke="#5b21b6" strokeWidth="2" strokeDasharray="5 4" data-role="mirror-axis" />;
    }

    const arrow = (
        <defs>
            <marker id={marker} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M0 0 L8 4 L0 8 Z" fill="#9a3412" />
            </marker>
        </defs>
    );
    if (cue === 'translation') {
        const [x, y] = project(data.source[0], gridSize);
        const [endX, endY] = project(data.images.translation[0], gridSize);
        return <g data-role="translation-cue">{arrow}
            <line x1={x} y1={y} x2={endX} y2={endY} stroke="#9a3412" strokeWidth="2.2" markerEnd={`url(#${marker})`} />
        </g>;
    }

    const [x, y] = project(data.rotation.center, gridSize);
    const clockwise = data.rotation.quarterTurns === 3;
    const radius = 13;
    return <g data-role="rotation-cue">{arrow}
        <circle cx={x} cy={y} r="3.5" fill="#9a3412" />
        <path d={`M ${x + radius} ${y} A ${radius} ${radius} 0 0 ${clockwise ? 1 : 0} ${x} ${y + (clockwise ? radius : -radius)}`}
            fill="none" stroke="#9a3412" strokeWidth="2" markerEnd={`url(#${marker})`} />
    </g>;
}

function ReflectionDistances({data}: {data: PlaneGridMotionProblem}) {
    const {reflection, source, images, gridSize} = data;
    const vertical = reflection.axis === 'vertical';
    return <g data-role="equal-distance-witnesses">
        {([0, 2] as const).map((vertex, index) => {
            const [x, y] = project(source[vertex], gridSize);
            const [otherX, otherY] = project(images.reflection[vertex], gridSize);
            const color = index === 0 ? '#a16207' : '#0e7490';
            return (
                <g key={vertex} stroke={color} strokeWidth="1.6">
                    <line x1={x} y1={y} x2={otherX} y2={otherY} strokeDasharray="4 3" />
                    {[0.25, 0.75].map(offset => {
                        const atX = x + (otherX - x) * offset;
                        const atY = y + (otherY - y) * offset;
                        return vertical
                            ? <line key={offset} x1={atX} y1={atY - 4} x2={atX} y2={atY + 4} />
                            : <line key={offset} x1={atX - 4} y1={atY} x2={atX + 4} y2={atY} />;
                    })}
                    <circle cx={x} cy={y} r="2.8" fill={color} />
                    <circle cx={otherX} cy={otherY} r="2.8" fill={color} />
                </g>
            );
        })}
    </g>;
}

export function PlaneGridDiagram({data, label, outlines, cue, distances = false}: {
    data: PlaneGridMotionProblem;
    label: string;
    outlines: readonly {role: OutlineRole; polygon: PlaneGridMotionPolygon}[];
    cue?: PlaneGridMotionKind;
    distances?: boolean;
}) {
    const {gridSize} = data;
    const edge = margin + gridSize * cell;
    const span = edge + margin;
    return (
        <svg viewBox={`0 0 ${span} ${span}`} className="block h-auto w-full rounded-md bg-white"
            role="img" aria-label={label} data-role="unnumbered-motion-grid">
            <g stroke="#cbd5e1" strokeWidth=".7">
                {Array.from({length: gridSize + 1}, (_, index) => {
                    const position = margin + cell * index;
                    return <g key={index}>
                        <line x1={position} y1={margin} x2={position} y2={edge} />
                        <line x1={margin} y1={position} x2={edge} y2={position} />
                    </g>;
                })}
            </g>
            {outlines.map(({role, polygon}) => {
                const {fill, stroke} = outlineColors[role];
                const points = polygon.map(point => project(point, gridSize).join(',')).join(' ');
                return <polygon key={role} points={points} fill={fill} fillOpacity=".85"
                    stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" data-outline={role} />;
            })}
            {cue && <MotionCue data={data} cue={cue} />}
            {distances && <ReflectionDistances data={data} />}
        </svg>
    );
}
