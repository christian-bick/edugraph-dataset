import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {CoordinateLineProblem} from '../../../../types/problems.ts';
import {validateProblemData} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {coordsEquation, point, slope} from '../proof-coordinate-format.ts';
import {SlopeCriterionApplicationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'slope-criterion-application';
export function SlopeApplication({data, answer}: {data: CoordinateLineProblem; answer: boolean}) {
    validateProblemData(id, data, [
        'reference',
        'direction',
        'relation',
        'through',
        'requiredDirection',
        'equation',
        'candidatePoint',
        'candidateDirection',
        'candidateTest',
        'candidateFits'
    ]);
    const [A, B] = data.reference,
        [a, b, c] = data.equation;
    const [dx, dy] = data.direction,
        [ux, uy] = data.candidateDirection;
    const parallel = data.relation === 'parallel';
    return (
        <ExerciseCard title={parallel ? 'Find a parallel line' : 'Find a perpendicular line'}>
            <p>
                In the Cartesian plane, line AB passes through A{point(A)} and B{point(B)}. Find an equation for the line
                through P{point(data.through)} {data.relation} to AB.
            </p>
            <p>
                A proposed line through P also passes through Q{point(data.candidatePoint)}. Use a slope or direction check
                to decide whether PQ is the line you found.
            </p>
            {answer && (
                <WorkedAnswer>
                    <p>
                        From A to B the displacement is {point(data.direction)} and the slope is {slope(data.direction)}.{' '}
                        {parallel ? 'Keep that direction' : 'Rotate that direction by a quarter turn'}. The requested line
                        has direction {point(data.requiredDirection)} and slope {slope(data.requiredDirection)}.
                    </p>
                    <p>
                        Its equation is <strong>{coordsEquation(data.equation)}</strong>. The normal ({a}, {b}) is
                        perpendicular to the required direction. Substituting P gives ({a})({data.through[0]}) + ({b})(
                        {data.through[1]}) = {c}, so the equation contains P.
                    </p>
                    <p>
                        PQ has displacement {point(data.candidateDirection)}.{' '}
                        {parallel
                            ? `The determinant is (${dx})(${uy}) − (${dy})(${ux})`
                            : `The dot product is (${dx})(${ux}) + (${dy})(${uy})`}{' '}
                        = {data.candidateTest}.{' '}
                        {data.candidateFits
                            ? `It is zero, so PQ has the required direction and is the requested line through P.`
                            : `It is nonzero, so PQ does not have the required direction.`}
                    </p>
                </WorkedAnswer>
            )}
        </ExerciseCard>
    );
}
const View = withConfig(SlopeCriterionApplicationViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) => (
    <SlopeApplication data={payload.problem.data} answer={payload.isSolutionView} />
));
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined')
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const el = document.getElementById('view');
        if (!el) return;
        root ??= createRoot(el);
        root.render(<View payload={payload} />);
    };
