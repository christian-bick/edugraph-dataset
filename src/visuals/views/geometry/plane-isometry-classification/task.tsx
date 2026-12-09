import type {MetricMap} from '../../../../types/plane-classification-problems.ts';
import type {PlaneMapMetricProblem} from '../../../../types/problems.ts';
import {validateProblemData} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {coordinateRule, formatPoint} from '../plane-motion-rendering.tsx';

const rule = (map: MetricMap) =>
    map.kind === 'horizontal-stretch' ? '(x, y) → (' + map.factor + 'x, y)' : coordinateRule(map);
export function PlaneIsometryClassificationTask({data, answer}: {data: PlaneMapMetricProblem; answer: boolean}) {
    validateProblemData('plane-isometry-classification', data, ['points', 'trials']);
    const [o, a, b] = data.points;
    const square = (a[0] - o[0]) ** 2 + (a[1] - o[1]) ** 2;
    return (
        <ExerciseCard title="Which maps are isometries?">
            <p>
                Compare these three plane maps. For each, decide whether it preserves every distance and whether it preserves
                every angle. Identify every isometry and justify each decision.
            </p>
            <ol className="list-none">
                {data.trials.map(({map}, i) => (
                    <li key={map.kind}>
                        <b>Map {'PQR'[i]}</b>　{rule(map)}
                    </li>
                ))}
            </ol>
            <p>
                Test points O {formatPoint(o)}, A {formatPoint(a)}, and B {formatPoint(b)} form a right angle AOB. Use them
                for a counterexample when a property fails.
            </p>
            {answer && (
                <WorkedAnswer>
                    {data.trials.map(({map, image, squaredLengthOA}, i) => (
                        <p key={map.kind}>
                            <b>Map {'PQR'[i]}. </b>
                            {map.kind === 'translation' ? (
                                <>
                                    This translation is an isometry. The same offset is added to both endpoints of any
                                    segment, so every displacement stays the same. All lengths and all angles are preserved.
                                </>
                            ) : map.kind === 'dilation' ? (
                                <>
                                    This dilation multiplies every displacement by {map.scale}. In particular OA² changes
                                    from {square} to {squaredLengthOA}, so it is not an isometry. The factor is positive, so
                                    each ray keeps its direction and every angle is preserved.
                                </>
                            ) : (
                                <>
                                    This horizontal stretch changes OA² from {square} to {squaredLengthOA}, so it is not an
                                    isometry. The images O′ {formatPoint(image[0])}, A′ {formatPoint(image[1])}, and B′{' '}
                                    {formatPoint(image[2])} give slopes 1/{map.factor} and −1/{map.factor}. Their product is
                                    −1/{map.factor ** 2}, so these rays are no longer perpendicular. The stretch also changes
                                    angle AOB.
                                </>
                            )}
                        </p>
                    ))}
                </WorkedAnswer>
            )}
        </ExerciseCard>
    );
}
