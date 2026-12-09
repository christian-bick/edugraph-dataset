import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {CoordinateFigureProofProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {ProofDiagram} from '../../geometry/euclidean-proof-diagram.tsx';
import {point, squared} from '../proof-coordinate-format.ts';
import {CoordinateFigureProofViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'coordinate-figure-proof';
export function CoordinateFigureProof({data, answer}: {data: CoordinateFigureProofProblem; answer: boolean}) {
    validateProblemData(id, data, ['kind']);
    if (data.kind === 'rectangle') {
        validateProblemData(id, data, ['vertices', 'sideVectors', 'diagonals', 'diagonalSquares', 'isRectangle']);
        const [A, B, C, D] = data.vertices,
            [u, v] = data.sideVectors,
            [ac, bd] = data.diagonals,
            [e, f] = data.diagonalSquares;
        return (
            <ExerciseCard title="Is this quadrilateral a rectangle?">
                <p>
                    The vertices, in order, are A{point(A)}, B{point(B)}, C{point(C)} and D{point(D)} in the Cartesian plane.
                </p>
                <ProofDiagram
                    points={{A, B, C, D}}
                    outline={['A', 'B', 'C', 'D']}
                    auxiliary={[
                        ['A', 'C'],
                        ['B', 'D']
                    ]}
                    label="Quadrilateral ABCD and its diagonals"
                />
                <p>Decide whether ABCD is a rectangle. Give a direct proof in words using exact coordinate distances.</p>
                {answer && (
                    <WorkedAnswer>
                        <p>
                            The displacement from A to B and from D to C is {point(u)}. From A to D and from B to C it is{' '}
                            {point(v)}. Both pairs of opposite sides are parallel, so ABCD is a parallelogram.
                        </p>
                        <p>
                            AC² = {squared(ac[0])} + {squared(ac[1])} = {e}. BD² = {squared(bd[0])} + {squared(bd[1])} = {f}.
                        </p>
                        <p>
                            {data.isRectangle
                                ? 'The diagonals are equal in length. A parallelogram with equal diagonals is a rectangle, so ABCD is a rectangle.'
                                : 'The diagonals have different lengths. Every rectangle has equal diagonals, so ABCD cannot be a rectangle.'}
                        </p>
                    </WorkedAnswer>
                )}
            </ExerciseCard>
        );
    }
    if (data.kind === 'circle') {
        validateProblemData(id, data, [
            'center',
            'radius',
            'point',
            'displacement',
            'distanceSquared',
            'radiusSquared',
            'onCircle'
        ]);
        const [dx, dy] = data.displacement;
        return (
            <ExerciseCard title="Does this point lie on the circle?">
                <p>
                    A circle in the Cartesian plane has center O{point(data.center)} and radius {data.radius}. The point P is
                    at {point(data.point)}.
                </p>
                <p>
                    Decide whether P lies on the circumference. Prove your answer directly in words using exact coordinate
                    distances.
                </p>
                {answer && (
                    <WorkedAnswer>
                        <p>
                            From O to P, the horizontal change is {dx} and the vertical change is {dy}. Thus OP² ={' '}
                            {squared(dx)} + {squared(dy)} = {data.distanceSquared}.
                        </p>
                        <p>
                            The squared radius is {squared(data.radius)} = {data.radiusSquared}. A point lies on this circle
                            exactly when its distance from O equals the radius.{' '}
                            {data.onCircle
                                ? 'The squared distances agree, so P lies on the circumference.'
                                : 'The squared distances differ, so P does not lie on the circumference.'}
                        </p>
                    </WorkedAnswer>
                )}
            </ExerciseCard>
        );
    }
    if (data.kind !== 'parallelogram') throw new ViewValidationError(id, 'Supply a coordinate figure.');
    validateProblemData(id, data, ['origin', 'sideSymbols', 'doubleMidpointOrigin']);
    const [h, k] = data.origin,
        [a, b, c, d] = data.sideSymbols,
        [h2, k2] = data.doubleMidpointOrigin;
    return (
        <ExerciseCard title="Prove a parallelogram’s diagonals bisect each other">
            <p>
                Take any nondegenerate parallelogram ABCD. Translate the Cartesian axes so A = {point(data.origin)}. Its
                adjacent sides AB and AD have arbitrary nonparallel displacements ({a}, {b}) and ({c}, {d}).
            </p>
            <p>
                Write a direct proof in words. Find both diagonal midpoints symbolically and explain why your argument covers
                every parallelogram.
            </p>
            {answer && (
                <WorkedAnswer>
                    <p>
                        Starting at A gives B = ({h} + {a}, {k} + {b}) and D = ({h} + {c}, {k} + {d}). Opposite sides have
                        the same directed displacement, so C = ({h} + {a} + {c}, {k} + {b} + {d}).
                    </p>
                    <p>
                        For AC, add the coordinates of A and C and halve each sum. Its midpoint is (({h2} + {a} + {c})/2, (
                        {k2} + {b} + {d})/2).
                    </p>
                    <p>
                        For BD, the sums of B’s and D’s coordinates are again {h2} + {a} + {c} and {k2} + {b} + {d}. Halving
                        yields the same point.
                    </p>
                    <p>
                        Each diagonal passes through the midpoint of the other. The side displacements were arbitrary and
                        translating the axes preserves midpoints, so the result holds for every parallelogram.
                    </p>
                </WorkedAnswer>
            )}
        </ExerciseCard>
    );
}
const View = withConfig(CoordinateFigureProofViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) => (
    <CoordinateFigureProof data={payload.problem.data} answer={payload.isSolutionView} />
));
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined')
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const el = document.getElementById('view');
        if (!el) return;
        root ??= createRoot(el);
        root.render(<View payload={payload} />);
    };
