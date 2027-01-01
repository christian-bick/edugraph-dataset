import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSafeInteger} from '../../../../types/problem-guards/values.ts';
import {constructionTriangle, type TheoremConstructionProblem} from '../../../../types/theorem-construction.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {ConstructionDiagram, DigitalConstruction} from '../theorem-construction-task.tsx';
import {type ConstructWithRightTriangleRatioViewConfig, ConstructWithRightTriangleRatioViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'construct-with-right-triangle-ratio';
const ratios = {
    sine: ['sin', 'opposite', 'hypotenuse', 'AC', 'BC'],
    cosine: ['cos', 'adjacent', 'hypotenuse', 'AB', 'BC'],
    tangent: ['tan', 'opposite', 'adjacent', 'AC', 'AB']
} as const;

const gcd = (a: number, b: number): number => b === 0 ? a : gcd(b, a % b);

function Core({payload, config}: {payload: ViewRenderPayload<typeof VIEW_ID>; config: ConstructWithRightTriangleRatioViewConfig}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!data || data.kind !== 'ratio-construction' || !Object.hasOwn(ratios, data.ratio) ||
        ![data.adjacent, data.opposite, data.hypotenuse].every(length => isSafeInteger(length) && length > 0) ||
        data.adjacent ** 2 + data.opposite ** 2 !== data.hypotenuse ** 2) {
        throw new ViewValidationError(VIEW_ID, 'Expected one exact right triangle at a specified scale.');
    }
    const {adjacent, opposite, hypotenuse} = data;
    const [label, numerator, denominator, numeratorSide, denominatorSide] = ratios[data.ratio];
    const factor = gcd(data[numerator], data[denominator]);
    const fraction = `${data[numerator] / factor}/${data[denominator] / factor}`;
    const digital = config.tool === 'digital';
    const triangle: TheoremConstructionProblem = {kind: 'theorem-construction', theorem: 'pythagoras',
        legs: [adjacent, opposite], targetSquared: hypotenuse ** 2};
    const result = constructionTriangle(triangle);
    return <ExerciseCard title="Construct a right triangle from a side ratio">
        <p>Construct triangle ABC with a right angle at A and reference angle θ at B.
            Use {label} θ = {fraction} and {denominatorSide} = {data[denominator]} cm. One grid step represents 1 cm.</p>
        <p>{digital ? 'Use a digital geometry tool and record the commands you run.' : 'Use a straightedge and compass and keep the construction marks.'}
            {' '}Verify the ratio using the drawn triangle.</p>
        <div className="max-w-[390px]">
            {digital ? <DigitalConstruction data={triangle} answer={isSolutionView} angleAtB />
                : <ConstructionDiagram points={result} stage={isSolutionView ? 3 : 0} right prime={false} marks={isSolutionView} angleAtB />}
        </div>
        {isSolutionView && <WorkedAnswer>
            <p>The given ratio makes {numeratorSide} = {data[denominator]} × {fraction} = {data[numerator]} cm.
                {denominator === 'hypotenuse'
                    ? <> Use the right-triangle square relation to find the other leg.</> : <> The two legs give the hypotenuse by the right-triangle square relation.</>}</p>
            {!digital && <ol className="list-decimal space-y-1 pl-5">
                <li>Draw a ray from A with the straightedge. Set the compass to {adjacent} cm and mark B on the ray.</li>
                <li>Construct a perpendicular at A with compass arcs and a straightedge. Set the compass to {opposite} cm and mark C on it.</li>
                <li>Join B to C with the straightedge and mark θ at B.</li>
            </ol>}
            <p>BC = √({adjacent}² + {opposite}²) = {hypotenuse} cm.</p>
            <p>{label} θ = {numeratorSide}/{denominatorSide} = {data[numerator]}/{data[denominator]} = {fraction}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(ConstructWithRightTriangleRatioViewSchema, Core);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
