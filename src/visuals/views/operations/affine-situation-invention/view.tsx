import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSignedAffineQuantityProblem} from '../../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {
    affineContextFor, AffineContextDescription, AffineRuleLine, AffineSubstitution, contextQuantity, quantityWithUnit, signedValue
} from '../affine-context-display.tsx';
import {AffineSituationInventionViewSchema, type AffineSituationInventionViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'affine-situation-invention';

export function AffineSituationInventionCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>; config: AffineSituationInventionViewConfig}) {
    const {data} = payload.problem;
    if (!isSignedAffineQuantityProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected a signed affine relationship.');
    const context = affineContextFor(data);
    if (!context) throw new ViewValidationError(VIEW_ID, 'Expected elapsed time and a signed measurement.');
    const {relation: {slope, intercept, points}, parameterWitness: {first}, input, output} = data;
    return <ExerciseCard title="Invent a situation for this rule">
        <AffineRuleLine slope={slope} intercept={intercept} />
        <p>Name two plausible quantities with units. Describe the starting value and how the output changes per input unit.
            Choose a sensible domain and verify one input–output pair in your situation.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <h2 className="font-semibold">One possible situation</h2>
            <AffineContextDescription data={data} context={context} upper={points.at(-1)!.x} />
            <p>The {contextQuantity(context)} starts {signedValue(intercept, output.unit, context)}.
                {slope === 0 ? ' It stays at this value throughout the interval.'
                    : ` Its signed value ${slope > 0 ? 'increases' : 'decreases'} by ${quantityWithUnit(Math.abs(slope), output.unit)} per ${input.unit.slice(0, -1)}.`}</p>
            <AffineSubstitution data={data} input={first.x} />
            <p>After {quantityWithUnit(first.x, input.unit)}, the {contextQuantity(context)} is {signedValue(first.y, output.unit, context)}.</p>
            <p>Any coherent situation with the same starting value and rate, a sensible domain and a checked example is valid.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const AffineSituationInvention = withConfig(AffineSituationInventionViewSchema, AffineSituationInventionCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<AffineSituationInvention payload={payload} />);
    };
}
