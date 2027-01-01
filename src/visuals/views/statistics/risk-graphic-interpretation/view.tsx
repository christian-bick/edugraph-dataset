import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {RiskGraphicInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'risk-graphic-interpretation';
type Payload = ViewRenderPayload<typeof id>;

export function RiskGraphicInterpretationCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(id, data, ['kind', 'source', 'group', 'event', 'horizon', 'count', 'total']);
    if (data.kind !== 'reported-risk-graphic' || data.total !== 100 || !Number.isInteger(data.count) || data.count <= 0 || data.count >= data.total) {
        throw new ViewValidationError(id, 'Expected a probability for a named event among one hundred comparable cases.');
    }
    return <ExerciseCard title="Interpret a probability headline">
        <figure className="space-y-3 rounded-xl border border-slate-300 bg-slate-50 p-4">
            <figcaption className="space-y-1">
                <p className="text-sm font-semibold text-slate-700">{data.source}</p>
                <p className="text-xl font-semibold">A {data.count}% chance that {data.event}</p>
            </figcaption>
            <div className="flex items-center gap-6">
                <svg width="194" height="194" className="shrink-0" viewBox="0 0 200 200" role="img" aria-label={`${data.count} of 100 squares are highlighted`}>
                    {Array.from({length: data.total}, (_, index) => <rect key={index} x={index % 10 * 20 + 2} y={Math.floor(index / 10) * 20 + 2}
                        width="16" height="16" rx="2" fill={index < data.count ? '#1d4ed8' : '#cbd5e1'} />)}
                </svg>
                <div className="space-y-2 text-sm">
                    <p><strong>One square</strong> represents one comparable case out of 100.</p>
                    <p><strong>Blue</strong> represents cases with the event.</p>
                    <p><strong>Forecast group</strong> {data.group}.</p>
                    <p><strong>Forecast window</strong> {data.horizon}.</p>
                </div>
            </div>
        </figure>
        <p>Name the event, reference group and time horizon. Use the highlighted squares and total to explain the headline and what can be predicted for one case.</p>
        {isSolutionView && <WorkedAnswer>
            <p>The event is that <strong>{data.event}</strong>. The forecast applies to {data.group} and covers {data.horizon}.</p>
            <p>There are {data.count} blue squares among {data.total} squares. The model estimates about <strong>{data.count} cases out of {data.total}</strong> with the event in a comparable group over that window.</p>
            <p>An individual case can have either outcome. A different group or window may have a different probability.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(RiskGraphicInterpretationViewSchema, RiskGraphicInterpretationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
