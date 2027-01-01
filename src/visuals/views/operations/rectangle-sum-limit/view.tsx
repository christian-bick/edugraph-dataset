import {createRoot} from 'react-dom/client';
import {isCalculusRefinementsProblem} from '../../../../types/calculus-refinement-problems.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {negateAffineScalar} from '../../../../types/problem-guards/algebra-affine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {affineCalculusText, CalculusLinePlot, calculusValue, Rectangles} from '../calculus-display.tsx';
import {factorText, signedInteger} from '../polynomial-operation-display.tsx';
import {RectangleSumLimitViewSchema, type RectangleSumLimitViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'rectangle-sum-limit';

export function RectangleSumLimitCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>; config: RectangleSumLimitViewConfig}) {
    const {data} = payload.problem;
    if (!isCalculusRefinementsProblem(data) || data.task !== 'integral') {
        throw new ViewValidationError(VIEW_ID, 'Expected consistent signed rectangle sums for a single affine rule.');
    }
    const {rule, interval, partitions, limit, correction} = data;
    const [start, end] = interval, length = end - start;
    const firstHeight = rule.slope * start + rule.intercept;
    const signedCorrection = correction.numerator < 0 ? negateAffineScalar(correction) : correction;
    return <ExerciseCard title="Find an integral as the limit of signed rectangle sums">
        <p>For f(x) = {affineCalculusText(rule, 'x')} on [{signedInteger(start)}, {signedInteger(end)}], use the right endpoint of
            each equal-width interval to set the rectangle height.</p>
        <div className="grid gap-2 sm:grid-cols-3">
            {partitions.map(partition => <figure key={partition.count} className="text-center text-sm">
                <CalculusLinePlot rule={rule} interval={interval} xLabel="x" yLabel="f(x)"
                    annotations={axes => <Rectangles start={start} partition={partition} axes={axes} />} />
                <figcaption>{partition.count} rectangles, width {calculusValue(partition.width)}</figcaption>
            </figure>)}
        </div>
        <p>The 4-rectangle heights from left to right are {partitions[0]!.heights.map(calculusValue).join(', ')}.
            Form the signed sum for n rectangles and find its limit as the width tends to zero.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>The width is {length}/n and x<sub>k</sub> = {signedInteger(start)} + {length}k/n. The right-endpoint
                height is {signedInteger(firstHeight)} {rule.slope < 0 ? '−' : '+'} {Math.abs(rule.slope) * length}k/n.
                Heights below the axis contribute negative terms.</p>
            <p>Multiply the heights by {length}/n and sum using 1 + 2 + ··· + n = n(n + 1)/2.</p>
            <p className="font-serif text-xl">S<sub>n</sub> = {length} · {factorText(firstHeight)}
                {' '}{rule.slope < 0 ? '−' : '+'} {Math.abs(rule.slope) * length ** 2}(n + 1)/(2n) = {calculusValue(limit)}
                {' '}{correction.numerator < 0 ? '−' : '+'} ({calculusValue(signedCorrection)})/n</p>
            <p>{partitions.map(partition => `S${partition.count} = ${calculusValue(partition.sum)}`).join(', ')}.
                As n grows, the correction tends to zero. The integral is <strong>{calculusValue(limit)}</strong>.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const RectangleSumLimit = withConfig(RectangleSumLimitViewSchema, RectangleSumLimitCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<RectangleSumLimit payload={payload} />);
    };
}
