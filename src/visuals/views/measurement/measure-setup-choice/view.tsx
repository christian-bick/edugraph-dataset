import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isMeasurementSetupProblem} from '../../../../types/problem-guards/measurement-setup.ts';
import type {MeasurementSetupProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ClockReadings, MeasurementSetupDiagram, setupTime} from '../measurement-setup-diagrams.tsx';
import {type MeasureSetupChoiceViewConfig, MeasureSetupChoiceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'measure-setup-choice';

const prompts = {
    ruler: 'Which setup lets you read the strip’s length from the mark at its far end?',
    tape: 'Which setup lets you read the board’s length directly from the tape?',
    'digital-clock': 'Which record gives the start and finish of the event?',
    'digital-scale': 'Which setup displays the mass of the items alone when loaded?',
    'measuring-jug': 'Which setup lets you read the amount of liquid at eye level?'
} satisfies Record<MeasurementSetupProblem['instrument'], string>;

function setupReason(data: MeasurementSetupProblem): string {
    switch (data.instrument) {
        case 'ruler':
            return `The strip starts at 0 cm, so the far end directly gives its length, ${data.lengthCentimetres} cm.`;
        case 'tape':
            return `The tape starts at the end of the board and runs straight along it, so it reads ${data.lengthCentimetres} cm. A bend adds tape length beyond the board’s length.`;
        case 'digital-clock':
            return `Record the times at the actual start, ${setupTime(data.eventMinutes[0])}, and finish, ${setupTime(data.eventMinutes[1])}. ${data.alternate[0] < data.eventMinutes[0]
                ? 'Starting early includes time before the event.'
                : 'Finishing late includes time after the event.'}`;
        case 'digital-scale':
            return `Set the scale to 0 g with the empty container on it. The loaded reading of ${data.valid.loadedGrams} g then gives the mass of the items alone.`;
        case 'measuring-jug':
            return `Hold your eye level with the liquid surface. That line meets the scale at ${data.fillLitres} L.`;
    }
}

export function MeasureSetupChoiceCore({payload}: {
    config: MeasureSetupChoiceViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, seed, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'instrument', 'valid', 'alternate']);
    if (!isMeasurementSetupProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one valid measurement setup and a contrasting setup for the same object or event.');
    }

    const choices = seed % 2 === 0 ? ['valid', 'alternate'] as const : ['alternate', 'valid'] as const;
    const letters = ['A', 'B'] as const;

    return (
        <main className="w-[1000px] max-w-full space-y-4 rounded-2xl bg-white p-6 font-sans text-slate-900">
            <h1 className="text-center text-xl font-bold">{prompts[data.instrument]}</h1>
            {data.instrument === 'digital-clock' && (
                <section className="mx-auto max-w-sm space-y-2 rounded-xl bg-slate-100 p-3" aria-label="Actual event">
                    <h2 className="text-center font-semibold">Actual event</h2>
                    <ClockReadings readings={data.eventMinutes} />
                </section>
            )}
            <div className="grid grid-cols-1 gap-4 min-[640px]:grid-cols-2">
                {choices.map((choice, index) => {
                    const selected = isSolutionView && choice === 'valid';
                    return (
                        <section key={choice} data-option={letters[index]} data-selected={selected || undefined}
                            className={selected
                                ? 'space-y-3 rounded-xl border-2 border-emerald-500 bg-emerald-50 p-4'
                                : 'space-y-3 rounded-xl border-2 border-slate-200 bg-slate-50 p-4'}>
                            <h2 className="font-bold">{letters[index]}{selected && ' · Correct setup'}</h2>
                            <MeasurementSetupDiagram data={data} choice={choice} />
                        </section>
                    );
                })}
            </div>
            {isSolutionView && (
                <p className="rounded-lg bg-emerald-50 p-4 font-semibold text-emerald-950" data-role="setup-reason">
                    {setupReason(data)}
                </p>
            )}
        </main>
    );
}

export const MeasureSetupChoice = withConfig(MeasureSetupChoiceViewSchema, MeasureSetupChoiceCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<MeasureSetupChoice payload={payload} />);
    };
}
