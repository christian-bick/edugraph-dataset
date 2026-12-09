import type {PlaneCoordinatePair as Point} from '../../../../types/geometry-problems.ts';
import type {AxisAnchor} from '../../../../types/plane-classification-problems.ts';
import type {PolygonSymmetryProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';

const letter = (i: number) => String.fromCharCode(65 + i);
const side = (i: number, n: number) => letter(i) + letter((i + 1) % n);
function anchorName(a: AxisAnchor, n: number) {
    return a.kind === 'vertex' ? letter(a.index) : 'midpoint of ' + side(a.index, n);
}
function anchorPoint(a: AxisAnchor, vertices: readonly Point[]): Point {
    const p = vertices[a.index]!,
        q = vertices[(a.index + 1) % vertices.length]!;
    return a.kind === 'vertex' ? p : [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
}
function polygonGiven({polygon, vertices}: PolygonSymmetryProblem) {
    const [a, b, c, d] = vertices as [Point, Point, Point, Point];
    switch (polygon) {
        case 'rectangle':
            return 'Rectangle ABCD has width ' + b[0] + ' and height ' + d[1] + '.';
        case 'parallelogram':
            return (
                'Parallelogram ABCD has base ' +
                b[0] +
                '. Moving from A to D goes ' +
                d[0] +
                ' units right and ' +
                d[1] +
                ' units up.'
            );
        case 'trapezoid':
            return (
                'Trapezoid ABCD has parallel bases AB = ' +
                b[0] +
                ' and DC = ' +
                (c[0] - d[0]) +
                '. Moving from A to D goes ' +
                (d[0] - a[0]) +
                ' units right and ' +
                d[1] +
                ' units up.'
            );
        case 'regular':
            return 'This regular ' + vertices.length + '-sided polygon has equal sides and equal interior angles.';
    }
}
function SymmetryDiagram({data, answer}: {data: PolygonSymmetryProblem; answer: boolean}) {
    const points = data.vertices;
    const xs = points.map(p => p[0]),
        ys = points.map(p => p[1]);
    const left = Math.min(...xs),
        right = Math.max(...xs),
        bottom = Math.min(...ys),
        top = Math.max(...ys);
    const cx = (left + right) / 2,
        cy = (bottom + top) / 2;
    const scale = Math.min(228 / (right - left), 138 / (top - bottom));
    const project = ([x, y]: Point): Point => [160 + (x - cx) * scale, 97 - (y - cy) * scale];
    const drawing = points.map(project);
    return (
        <svg
            className="mx-auto w-full max-w-sm"
            viewBox="0 0 320 194"
            role="img"
            aria-label="Labeled polygon in boundary order"
        >
            <polygon points={drawing.map(p => p.join(',')).join(' ')} fill="#dbeafe" stroke="#1e40af" strokeWidth="2.5" />
            {answer &&
                data.axes.map(([a, b]) => {
                    const p = project(anchorPoint(a, points)),
                        q = project(anchorPoint(b, points));
                    const dx = q[0] - p[0],
                        dy = q[1] - p[1],
                        extension = 12 / Math.hypot(dx, dy);
                    return (
                        <line
                            key={a.kind + a.index + b.kind + b.index}
                            x1={p[0] - extension * dx}
                            y1={p[1] - extension * dy}
                            x2={q[0] + extension * dx}
                            y2={q[1] + extension * dy}
                            stroke="#92400e"
                            strokeWidth="1.5"
                            strokeDasharray="4 3"
                        />
                    );
                })}
            {drawing.map(([x, y], i) => {
                const dx = x - 160,
                    dy = y - 97,
                    l = Math.hypot(dx, dy);
                return (
                    <g key={letter(i)}>
                        <circle cx={x} cy={y} r="2.7" fill="#1e40af" />
                        <text
                            x={x + (12 * dx) / l}
                            y={y + (12 * dy) / l + 4}
                            textAnchor="middle"
                            fontSize="13"
                            fontWeight="bold"
                        >
                            {letter(i)}
                        </text>
                    </g>
                );
            })}
            {data.center &&
                (() => {
                    const [x, y] = project(data.center);
                    return (
                        <g>
                            <circle cx={x} cy={y} r="3" fill="#334155" />
                            <text x={x + 5} y={y - 4} fontSize="12">
                                O
                            </text>
                        </g>
                    );
                })()}
        </svg>
    );
}
export function PolygonSymmetryDescriptionTask({data, answer}: {data: PolygonSymmetryProblem; answer: boolean}) {
    validateProblemData('polygon-symmetry-description', data, ['vertices', 'polygon', 'rotations']);
    if (!Array.isArray(data.axes)) {
        throw new ViewValidationError('polygon-symmetry-description', 'Reflection axes must be an array, possibly empty.');
    }
    const n = data.vertices.length;
    return (
        <ExerciseCard title="Describe the symmetries">
            <p>
                {polygonGiven(data)}{' '}
                {data.center &&
                    (data.polygon === 'regular'
                        ? 'Point O is its center.'
                        : 'Point O is the intersection of its diagonals.')}
            </p>
            <SymmetryDiagram data={data} answer={answer} />
            <p>
                Describe every rotation and reflection that carries the figure onto itself. Give all rotation angles from 0°
                up to but excluding 360°, name their centers, and locate every reflection axis.
            </p>
            {answer && (
                <WorkedAnswer>
                    <p>
                        <b>Rotations.</b> A 0° turn works about any point.{' '}
                        {data.rotations.length > 1
                            ? 'The other angles are ' +
                              data.rotations
                                  .slice(1)
                                  .map(a => a + '°')
                                  .join(', ') +
                              ', each about O.'
                            : 'There are no other angles.'}
                    </p>
                    <p>
                        <b>Reflections.</b>{' '}
                        {data.axes.length === 0
                            ? 'There is no reflection axis.'
                            : data.axes.length +
                              ' ' +
                              (data.axes.length === 1 ? 'axis' : 'axes') +
                              '. Each passes through the indicated pair: ' +
                              data.axes.map(([a, b]) => anchorName(a, n) + ' and ' + anchorName(b, n)).join('; ') +
                              '.'}
                    </p>
                    {data.polygon === 'regular' ? (
                        <p>
                            Each rotation is a whole number of vertex steps. A reflection can send A to any one of the {n}{' '}
                            vertices and reverses the order of the others. The {n} listed axes give all those possibilities.
                        </p>
                    ) : data.polygon === 'trapezoid' ? (
                        <p>
                            The unequal parallel bases must each map to itself. This rules out a nonzero rotation. A
                            reflection would have to bisect both bases perpendicularly.{' '}
                            {data.axes.length
                                ? 'Their midpoints are aligned, so this axis works.'
                                : 'Their midpoints are offset, so no such line works.'}
                        </p>
                    ) : data.polygon === 'rectangle' ? (
                        <p>
                            The longer sides must map to longer sides, which allows a half-turn and the two lines through
                            opposite side midpoints. Reflection across a diagonal would exchange unequal sides.
                        </p>
                    ) : (
                        <p>
                            Opposite vertices exchange under a half-turn. The sides have two different lengths and meet
                            obliquely. An axis fixing opposite vertices would exchange unequal sides, and an axis bisecting
                            opposite sides would require right angles.
                        </p>
                    )}
                </WorkedAnswer>
            )}
        </ExerciseCard>
    );
}
