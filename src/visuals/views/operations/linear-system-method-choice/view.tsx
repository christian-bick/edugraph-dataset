import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isPlanarLinearSystemProblem} from '../../../../types/problem-guards/planar-linear-system.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {exactNumericValue} from '../numerical-power-expression-format.tsx';
import {PlanarSystemEquations} from '../planar-linear-system-rendering.tsx';
import {signedInteger} from '../polynomial-operation-display.tsx';
import {LinearSystemMethodChoiceViewSchema, type LinearSystemMethodChoiceViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'linear-system-method-choice';

export function LinearSystemMethodChoiceCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>; config: LinearSystemMethodChoiceViewConfig;
}) {
    const {data} = payload.problem;
    if (!isPlanarLinearSystemProblem(data) || data.profile !== 'method-comparison'
        || !data.trialStudy || data.solution.kind !== 'one') {
        throw new ViewValidationError(VIEW_ID, 'Expected one linear system with a bounded trial and graph setup.');
    }
    const {rows, graphStep} = data.trialStudy;
    const {solution: {point}, elimination: {leftMultiplier, remainder}, lines: [first, second]} = data;
    const found = rows.find(row => row.matches);
    const x = point.x.numerator / point.x.denominator;
    return <ExerciseCard title="Choose a method for an exact ordered pair">
        <PlanarSystemEquations data={data} />
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-lg border border-slate-200 px-3 py-2 text-base">
            <dt className="font-semibold">Accuracy</dt><dd>Give the exact values of both coordinates.</dd>
            <dt className="font-semibold">Trial table</dt><dd>The supplied x-values are {rows.map(row => signedInteger(row.x)).join(', ')}.</dd>
            <dt className="font-semibold">Graph paper</dt><dd>The grid spacing is {graphStep} unit on each axis.</dd>
            <dt className="font-semibold">Algebra</dt><dd>You may rearrange and combine equations by hand.</dd>
        </dl>
        <p>Compare trials, graphing and algebra for these equations. Recommend a method and justify how its accuracy
            and effort compare with at least one alternative.</p>
        {payload.isSolutionView && <WorkedAnswer>
            {found
                ? <><p><strong>A short trial table works well.</strong> When x = {signedInteger(found.x)}, equation 1 gives
                    y = {signedInteger(found.y)}. The second left side gives {signedInteger(found.secondLeft)},
                    matching its constant. The exact solution is <strong>({signedInteger(found.x)}, {signedInteger(found.y)})</strong>.</p>
                    <p>The three supplied values include the match. Graphing would involve plotting both lines
                        and checking the crossing. Algebra also gives an exact pair by eliminating a variable.</p></>
                : <><p><strong>Use algebra for the exact pair.</strong> Multiply equation 1 by {leftMultiplier} and subtract equation 2.
                    This cancels y and gives {signedInteger(remainder.a)}x = {signedInteger(remainder.c)}.
                    Substituting x = {exactNumericValue(point.x)} into equation 1 gives y = {exactNumericValue(point.y)}.</p>
                    <p>The second left-side values for the supplied trials are {rows.map(row => signedInteger(row.secondLeft)).join(', ')}.
                        None equals {signedInteger(second.c)}. The graph brackets x between {signedInteger(Math.floor(x))} and
                        {' '}{signedInteger(Math.ceil(x))} on the unit grid. Algebra gives the exact pair
                        {' '}<strong>({exactNumericValue(point.x)}, {exactNumericValue(point.y)})</strong>.</p></>}
            <p>Equation 1 requires {signedInteger(first.c)} and equation 2 requires {signedInteger(second.c)}.
                At the recommended pair, the two left sides give exactly these values.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const LinearSystemMethodChoice = withConfig(LinearSystemMethodChoiceViewSchema, LinearSystemMethodChoiceCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<LinearSystemMethodChoice payload={payload} />);
    };
}
