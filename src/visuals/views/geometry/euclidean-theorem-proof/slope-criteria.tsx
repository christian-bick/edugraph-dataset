import type {CoordinateLineProblem} from '../../../../types/problems.ts';
import {validateProblemData} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {point} from '../../coordinate/proof-coordinate-format.ts';

export function SlopeCriterionProof({data, answer}: {data: CoordinateLineProblem; answer: boolean}) {
    validateProblemData('euclidean-theorem-proof', data, ['relation', 'criterion', 'reference', 'direction']);
    const parallel = data.criterion === 'zero-determinant';
    const [A, B] = data.reference;
    return (
        <ExerciseCard title={parallel ? 'Prove the parallel slope criterion' : 'Prove the perpendicular slope criterion'}>
            <p>
                Let ℓ and k be distinct lines in the Cartesian plane. Their nonzero direction displacements are (a, b) and
                (c, d), with horizontal change first. For example, the line from A{point(A)} to B{point(B)} has displacement{' '}
                {point(data.direction)}.
            </p>
            <p>
                Write a direct proof in words of both directions of the {data.relation} slope criterion. State the rule for
                finite slopes and address vertical and horizontal lines.
            </p>
            {answer && (
                <WorkedAnswer>
                    {parallel ? (
                        <>
                            <p>
                                Parallel lines have proportional directions, so (c, d) = t(a, b) for a nonzero t. Thus ad =
                                bc. Conversely, if ad = bc and a ≠ 0, then (c, d) = (c/a)(a, b). If a = 0, then b ≠ 0 and the
                                equality forces c = 0, so both directions are vertical. In each case the distinct lines are
                                parallel.
                            </p>
                            <p>
                                When both runs are nonzero, dividing ad = bc by ac gives d/c = b/a. Thus two nonvertical
                                lines are parallel exactly when their slopes are equal. This includes two horizontal lines of
                                slope zero. A vertical line is parallel exactly to another vertical line.
                            </p>
                        </>
                    ) : (
                        <>
                            <p>
                                Place both direction arrows at the origin. Their squared lengths are a² + b² and c² + d². The
                                squared distance between their tips is (a − c)² + (b − d)². By the Pythagorean theorem and
                                its converse, they enclose a right angle exactly when that last square equals the sum of the
                                first two.
                            </p>
                            <p>
                                Expanding and cancelling gives ac + bd = 0. For two nonzero runs, division by ac yields
                                (b/a)(d/c) = −1, and reversing the steps proves sufficiency. Thus nonvertical perpendicular
                                lines have slopes that are negative reciprocals.
                            </p>
                            <p>
                                If a = 0, then b ≠ 0 and the condition becomes d = 0. The first line is vertical and the
                                second horizontal. The same argument with the roles exchanged proves the reverse case. Every
                                horizontal–vertical pair satisfies the condition.
                            </p>
                        </>
                    )}
                </WorkedAnswer>
            )}
        </ExerciseCard>
    );
}
