import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {PlaceValueScalingDigitStrip} from '../place-value-scaling-digit-strip.tsx';
import {
    displayPlaceName, isValidPlaceValueScalingProblem, placeValueScalingPresentation
} from '../place-value-scaling-helpers.ts';
import {type PlaceValueScalingExplanationViewConfig, PlaceValueScalingExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

interface CoreProps {
    config: PlaceValueScalingExplanationViewConfig;
    payload: ViewRenderPayload<'place-value-scaling-explanation'>;
}

const VIEW_ID = 'place-value-scaling-explanation';

export function PlaceValueScalingExplanationCore({payload}: CoreProps) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['task', 'number', 'digits', 'repeatedDigit', 'leftPlace', 'rightPlace', 'scaleFactor']);
    if (!isValidPlaceValueScalingProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one coherent factor-ten relationship between equal digits in adjacent places.');
    }

    const {multiplicationEquation, divisionEquation} = placeValueScalingPresentation(data);
    const leftPlace = displayPlaceName(data.leftPlace.name).toLowerCase();
    const rightPlace = displayPlaceName(data.rightPlace.name).toLowerCase();

    return (
        <div className="w-[740px] rounded-2xl bg-white p-7 font-sans text-slate-900">
            <PlaceValueScalingDigitStrip data={data} />

            <div className="mt-4 grid grid-cols-2 gap-3 text-center font-mono text-xl font-bold">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">{multiplicationEquation}</div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">{divisionEquation}</div>
            </div>

            {isSolutionView ? (
                <p className="mt-4 rounded-lg border-2 border-emerald-500 bg-emerald-50 px-5 py-4 text-lg leading-relaxed text-emerald-950">
                    {`${data.scaleFactor} units in the ${rightPlace} place make one unit in the ${leftPlace} place. ` +
                        `Both highlighted digits count ${data.repeatedDigit} units of their own place. ` +
                        `Multiplying the value on the right by ${data.scaleFactor} gives the value on the left. ` +
                        `Dividing the value on the left by ${data.scaleFactor} reverses the exchange.`}
                </p>
            ) : (
                <p className="mt-4 px-2 text-center text-lg font-semibold leading-relaxed">
                    Explain in words why multiplying and dividing by {data.scaleFactor} connect the values of the highlighted digits.
                </p>
            )}
        </div>
    );
}

export const PlaceValueScalingExplanation = withConfig(PlaceValueScalingExplanationViewSchema, PlaceValueScalingExplanationCore);

let root: ReturnType<typeof createRoot> | null = null;

if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<'place-value-scaling-explanation'>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<PlaceValueScalingExplanation payload={payload} />);
        }
    };
}
