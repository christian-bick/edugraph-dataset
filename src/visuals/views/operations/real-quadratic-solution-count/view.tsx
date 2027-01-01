import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {factorText, signedInteger} from '../polynomial-operation-display.tsx';
import {discriminantWork, Given, scalar, standard, validateQuadratic} from '../quadratic-display.tsx';
import {RealQuadraticSolutionCountViewSchema, type RealQuadraticSolutionCountViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'real-quadratic-solution-count';
const counts = ['No distinct real solutions', 'One distinct real solution', 'Two distinct real solutions'] as const;

export function RealQuadraticSolutionCountCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>; config: RealQuadraticSolutionCountViewConfig;
}) {
    const {data} = payload.problem;
    validateQuadratic(VIEW_ID, data);
    if (!data.realSolutionSet) throw new ViewValidationError(VIEW_ID, 'Expected a quadratic with a specified real solution set.');
    const {a, b, discriminant, symbol, roots, realSolutionSet: {distinctCount}} = data;
    const work = discriminantWork(data);
    return <ExerciseCard title="Count the distinct real solutions">
        <Given>{standard(data)}</Given>
        <p>Use the expression under the square root in the quadratic formula. Decide how many distinct real values satisfy
            the equation and justify your count.</p>
        <p className="font-serif text-xl">{symbol} = ({signedInteger(-b)} ± √({work})) / {factorText(2 * a)}</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p className="font-serif text-xl">Δ = {work} = {signedInteger(discriminant)}</p>
            <p><strong>{counts[distinctCount]}.</strong>{roots.kind === 'double-real'
                ? ` The square root is zero. Adding and subtracting zero give the same value, ${symbol} = ${scalar(roots.value)}, so the repeated root counts once.`
                : roots.kind === 'real-pair'
                    ? ' The positive discriminant has a nonzero real square root. Adding and subtracting it give different values because the denominator is nonzero.'
                    : ' A negative number has no real square root, so neither branch of the formula gives a real value.'}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const RealQuadraticSolutionCount = withConfig(RealQuadraticSolutionCountViewSchema, RealQuadraticSolutionCountCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<RealQuadraticSolutionCount payload={payload} />);
    };
}
