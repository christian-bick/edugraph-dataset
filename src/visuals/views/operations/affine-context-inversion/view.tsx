import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSignedAffineQuantityProblem} from '../../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {
    affineConstant, AffineContextDescription, affineNumber, affineOperand, AffineRuleLine, AffineSubstitution,
    contextQuantity, quantityWithUnit, signedValue
} from '../affine-context-display.tsx';
import {AffineContextInversionViewSchema, type AffineContextInversionViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'affine-context-inversion';

export function AffineContextInversionCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>; config: AffineContextInversionViewConfig}) {
    const {data} = payload.problem;
    if (!isSignedAffineQuantityProblem(data) || data.source !== 'signed-inversion') {
        throw new ViewValidationError(VIEW_ID, 'Expected a nonconstant affine model with a unique input for the stated output.');
    }
    const {application: {context, interval, point}, relation: {slope, intercept}, input, output} = data;
    const isolated = point.y - intercept;
    const quantity = contextQuantity(context);
    const meaning = signedValue(point.y, output.unit, context);
    return <ExerciseCard title="Recover an input from a model">
        <AffineContextDescription data={data} context={context} upper={interval[1]} />
        <AffineRuleLine slope={slope} intercept={intercept} />
        <p>When is the {quantity} {meaning}? Find the elapsed time using the rule, check that it is inside the
            model interval and explain what the answer means.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>The stated condition gives y = {quantityWithUnit(point.y, output.unit)}. Subtract {affineNumber(intercept)} from both sides,
                then divide by the nonzero coefficient {affineNumber(slope)}.</p>
            <p className="font-mono">{affineNumber(slope)}x{affineConstant(intercept)} = {affineNumber(point.y)}</p>
            <p className="font-mono">{affineNumber(slope)}x = {affineNumber(point.y)} − {affineOperand(intercept)} = {affineNumber(isolated)}</p>
            <p className="font-mono">x = {affineNumber(isolated)} ÷ {affineOperand(slope)} = {point.x}</p>
            <p>The time lies in the interval because 0 ≤ {point.x} ≤ {interval[1]}. Substituting it gives the requested output.</p>
            <AffineSubstitution data={data} input={point.x} />
            <p>After {quantityWithUnit(point.x, input.unit)}, the {quantity} is {meaning}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const AffineContextInversion = withConfig(AffineContextInversionViewSchema, AffineContextInversionCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<AffineContextInversion payload={payload} />);
    };
}
