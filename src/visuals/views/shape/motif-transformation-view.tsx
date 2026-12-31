import {useId, type ReactNode} from 'react';
import type {MotifTransformationProblem, OrnamentMotion, PlaneCoordinatePair} from '../../../types/geometry-problems.ts';
import {isMotifTransformationProblem, ornamentFrame, ornamentMotifCenter} from '../../../types/problem-guards/motif-transformations.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {polygonPoints} from '../measure/volume-unit-cube-helpers.ts';

const pitch = 16;
const inset = 12;
const width = ornamentFrame.width * pitch;
const height = ornamentFrame.height * pitch;
const project = ([x, y]: PlaneCoordinatePair) => ({x: inset + x * pitch, y: inset + height - y * pitch});
const verticalGrid = Array.from({length: ornamentFrame.width + 1}, (_, index) => {
    const x = inset + index * pitch;
    return `M${x} ${inset}v${height}`;
}).join(' ');
const horizontalGrid = Array.from({length: ornamentFrame.height + 1}, (_, index) => {
    const y = inset + index * pitch;
    return `M${inset} ${y}h${width}`;
}).join(' ');

export const motifMotionNames = {translation: 'Slide', rotation: 'Turn', reflection: 'Flip'} as const;

export function validateMotifTransformation(viewId: string, data: unknown): MotifTransformationProblem {
    validateProblemData(viewId, data, ['kind', 'motifs', 'sourceIndex', 'targetIndex', 'motion']);
    if (!isMotifTransformationProblem(data)) {
        throw new ViewValidationError(viewId, 'Expected a repeated motif pair and an exact rigid motion from A to B.');
    }
    return data;
}

export function MotifExercise({children}: {children: ReactNode}) {
    return <main className="w-[900px] max-w-full space-y-4 rounded-2xl bg-white p-6 font-sans text-slate-900">{children}</main>;
}

function MotionOverlay({data}: {data: MotifTransformationProblem}) {
    const arrow = useId();
    const source = project(data.motifs[data.sourceIndex][0]);
    const target = project(data.motifs[data.targetIndex][0]);
    const {motion} = data;
    const marker = `url(#${arrow})`;
    const arrowhead = (
        <defs>
            <marker id={arrow} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto">
                <path d="M0 0L8 4L0 8Z" fill="#047857" />
            </marker>
        </defs>
    );
    switch (motion.kind) {
        case 'translation':
            return (
                <g data-role="slide-overlay" stroke="#047857" strokeWidth="3" fill="none">
                    {arrowhead}
                    <line x1={source.x} y1={source.y} x2={target.x} y2={target.y} markerEnd={marker} />
                </g>
            );
        case 'reflection': {
            const axis = project([motion.axisX, 0]).x;
            return (
                <g data-role="flip-overlay" stroke="#047857" fill="none">
                    <line x1={axis} y1={inset + pitch} x2={axis} y2={inset + height - pitch} strokeWidth="3" strokeDasharray="7 5" />
                    <line x1={source.x} y1={source.y} x2={target.x} y2={target.y} strokeWidth="2" />
                    <path d={`M${axis} ${source.y - 7}h7v7`} strokeWidth="1.5" />
                    <text x={axis + 8} y={inset + pitch} fill="#065f46" stroke="none" fontSize="13" fontWeight="700">Mirror line</text>
                </g>
            );
        }
        case 'rotation': {
            const center = project(motion.center);
            const radius = Math.hypot(source.x - center.x, source.y - center.y);
            const sweep = motion.quarterTurns === 1 ? 0 : 1;
            return (
                <g data-role="turn-overlay" stroke="#047857" fill="none">
                    {arrowhead}
                    <path d={`M${source.x} ${source.y}L${center.x} ${center.y}L${target.x} ${target.y}`}
                        strokeWidth="1.5" strokeDasharray="5 4" />
                    <path d={`M${source.x} ${source.y}A${radius} ${radius} 0 0 ${sweep} ${target.x} ${target.y}`}
                        strokeWidth="3" markerEnd={marker} />
                    <circle cx={center.x} cy={center.y} r="5" fill="#047857" stroke="white" strokeWidth="1.5" aria-label="Center of rotation" />
                </g>
            );
        }
    }
}

export function OrnamentStrip({data, solution}: {data: MotifTransformationProblem; solution: boolean}) {
    const band = project([0, 12]);
    return (
        <svg viewBox={`0 0 ${width + 2 * inset} ${height + 2 * inset}`}
            role="img" aria-label="Three repeats of a two-motif ornament, with neighboring motifs A and B marked"
            className="w-full rounded-xl border border-slate-200 bg-white" data-role="ornament">
            <rect x={band.x} y={band.y} width={width} height={8 * pitch} fill="#f1f5f9" />
            <path d={`${verticalGrid} ${horizontalGrid}`} stroke="#e2e8f0" strokeWidth=".8" fill="none" />
            <path d={`M${band.x} ${band.y}h${width} M${band.x} ${band.y + 8 * pitch}h${width}`} fill="none" stroke="#94a3b8" />
            {data.motifs.map((motif, index) => {
                const letter = index === data.sourceIndex ? 'A' : index === data.targetIndex ? 'B' : undefined;
                const stroke = letter === 'A' ? '#1d4ed8' : letter === 'B' ? '#b45309' : '#475569';
                const fill = letter === 'A' ? '#bfdbfe' : letter === 'B' ? '#fde68a' : '#cbd5e1';
                const corner = project(motif[0]);
                const [centerX, centerY] = ornamentMotifCenter(motif);
                const tag = project([centerX, centerY - 3]);
                return (
                    <g key={index} data-motif={index} data-marked-motif={letter}>
                        <polygon points={polygonPoints(motif.map(project))} fill={fill} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
                        {letter && (
                            <>
                                <circle cx={corner.x} cy={corner.y} r="3.5" fill={stroke} stroke="white" strokeWidth="1" />
                                <text x={tag.x} y={tag.y + 6} fill={stroke} textAnchor="middle" fontSize="16" fontWeight="700">{letter}</text>
                            </>
                        )}
                    </g>
                );
            })}
            {solution && <MotionOverlay data={data} />}
        </svg>
    );
}

export function describeOrnamentMotion(motion: OrnamentMotion): string {
    switch (motion.kind) {
        case 'translation': {
            const distance = Math.abs(motion.offset[0]) === 6 ? 'six' : 'eight';
            const direction = motion.offset[0] < 0 ? 'left' : 'right';
            return `Slide A ${distance} grid squares to the ${direction} to reach B.`;
        }
        case 'rotation': {
            const direction = motion.quarterTurns === 1 ? 'counterclockwise' : 'clockwise';
            return `Turn A one quarter-turn ${direction} about the marked center to reach B.`;
        }
        case 'reflection':
            return 'Flip A across the vertical mirror line halfway between the motifs to reach B.';
    }
}
