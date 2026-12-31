import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {WholeNumberRepresentation} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {isWholeNumberRepresentationsProblem} from './helpers.ts';
import {
    type PlaceValueRepresentationExplanationViewConfig, PlaceValueRepresentationExplanationViewSchema
} from './spec.ts';
import '../../../../tailwind.css';

interface CoreProps {
    config: PlaceValueRepresentationExplanationViewConfig;
    payload: ViewRenderPayload<'place-value-representation-explanation'>;
}

const VIEW_ID = 'place-value-representation-explanation';
const numberFormatter = new Intl.NumberFormat('en-US');

function RepresentationChart({representation, showValues}: {
    representation: WholeNumberRepresentation;
    showValues: boolean;
}) {
    const [left, right] = representation.sumOperands;
    const equation = `${numberFormatter.format(left)} + ${numberFormatter.format(right)} = ${numberFormatter.format(representation.number)}`;

    return (
        <table className="w-full table-fixed border-separate border-spacing-x-1 border-spacing-y-1 text-center">
            <caption className="pb-2 font-mono text-2xl font-bold text-indigo-950">{equation}</caption>
            <thead>
                <tr>
                    <th scope="col" className="w-24 text-left text-xs font-semibold">Place</th>
                    {representation.placeValues.map(place => (
                        <th scope="col" className="px-1 text-xs font-semibold leading-tight capitalize" key={place.name}>
                            {place.name.replaceAll('-', ' ')}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                <tr>
                    <th scope="row" className="text-left text-xs font-semibold">Digit</th>
                    {representation.placeValues.map(place => (
                        <td className="rounded-md border border-indigo-200 bg-indigo-50 py-1 font-mono text-xl font-bold" key={place.name}>
                            {place.digit}
                        </td>
                    ))}
                </tr>
                {showValues && (
                    <tr>
                        <th scope="row" className="text-left text-xs font-semibold">Value</th>
                        {representation.placeValues.map(place => (
                            <td className="rounded-md border border-emerald-300 bg-emerald-50 py-1 font-mono text-sm font-bold text-emerald-950" key={place.name}>
                                {numberFormatter.format(place.value)}
                            </td>
                        ))}
                    </tr>
                )}
            </tbody>
        </table>
    );
}

export function PlaceValueRepresentationExplanationCore({payload}: CoreProps) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['representations']);
    if (!isWholeNumberRepresentationsProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected a whole-number place chart and sum followed by the regrouping example at one million.');
    }

    return (
        <div className="w-[880px] rounded-2xl bg-white p-7 font-sans text-slate-900">
            {!isSolutionView && (
                <p className="mb-4 text-center text-lg font-semibold leading-relaxed">
                    Explain in words how each place chart shows the total of its sum. What do the zeros mean, and how does adding one make a million?
                </p>
            )}

            <div className="space-y-3">
                {data.representations.map(representation => (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3" key={representation.number}>
                        <RepresentationChart representation={representation} showValues={isSolutionView} />
                    </div>
                ))}
            </div>

            {isSolutionView && (
                <div className="mt-4 space-y-2 rounded-lg border-2 border-emerald-500 bg-emerald-50 px-5 py-4 text-base leading-relaxed text-emerald-950">
                    <p>Each digit counts units of its place. The values under the digits make up the same total as the sum above the chart. A zero means there are no units in that place.</p>
                    <p>In the second sum, adding one makes ten ones. Trade them for one ten, then repeat when each higher place reaches ten. The last trade makes one million and leaves zero units in every lower place.</p>
                </div>
            )}
        </div>
    );
}

export const PlaceValueRepresentationExplanation = withConfig(
    PlaceValueRepresentationExplanationViewSchema, PlaceValueRepresentationExplanationCore
);

let root: ReturnType<typeof createRoot> | null = null;

if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<'place-value-representation-explanation'>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<PlaceValueRepresentationExplanation payload={payload} />);
        }
    };
}
