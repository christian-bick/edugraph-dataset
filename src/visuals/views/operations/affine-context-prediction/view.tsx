import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSignedAffineQuantityProblem} from '../../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {AffineContextDescription, AffineRuleLine, AffineSubstitution, contextQuantity, quantityWithUnit, signedValue} from '../affine-context-display.tsx';
import {AffineContextPredictionViewSchema, type AffineContextPredictionViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'affine-context-prediction';

export function AffineContextPredictionCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>; config: AffineContextPredictionViewConfig}) {
    const {data} = payload.problem;
    if (!isSignedAffineQuantityProblem(data) || data.source !== 'signed-prediction') {
        throw new ViewValidationError(VIEW_ID, 'Expected a contextual affine substitution with an attained value.');
    }
    const {application: {context, interval, point}, relation: {slope, intercept}, input, output} = data;
    const time = quantityWithUnit(point.x, input.unit);
    return <ExerciseCard title="Predict a quantity from a model">
        <AffineContextDescription data={data} context={context} upper={interval[1]} />
        <AffineRuleLine slope={slope} intercept={intercept} />
        <p>Find y after {time}. Explain what your answer and its sign mean in this situation, including the output unit.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>Substitute x = {point.x} into the rule.</p>
            <AffineSubstitution data={data} input={point.x} />
            <p>After {time}, the model gives {quantityWithUnit(point.y, output.unit)}.
                The {contextQuantity(context)} is {signedValue(point.y, output.unit, context)}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const AffineContextPrediction = withConfig(AffineContextPredictionViewSchema, AffineContextPredictionCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<AffineContextPrediction payload={payload} />);
    };
}
