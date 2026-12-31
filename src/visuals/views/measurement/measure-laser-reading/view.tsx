import {createRoot} from 'react-dom/client';
import type {LaserDecimalPlaces, LaserReferencePoint} from '../../../../types/laser-distance-observation.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isLaserDistanceObservationProblem, laserDisplayStepMm} from '../../../../types/problem-guards/laser-distance-observation.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {MeasureLaserReadingViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'measure-laser-reading';

function metresText(millimetres: number, places: LaserDecimalPlaces): string {
    const digits = String(millimetres).padStart(4, '0');
    return `${digits.slice(0, -3)}.${digits.slice(-3).slice(0, places)}`;
}

function RangefinderDiagram({display, step, referencePoint}: {
    display: string;
    step: string;
    referencePoint: LaserReferencePoint;
}) {
    const front = referencePoint === 'front';
    const reference = front ? 'Front' : 'Rear';
    return (
        <figure className="grid grid-cols-[minmax(168px,35%)_minmax(0,1fr)_52px] items-center rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5"
            aria-label="Laser rangefinder aimed at a wall">
            <div className="relative col-start-1 row-start-1 rounded-xl border-2 border-slate-950 bg-slate-800 px-3 py-4 shadow-sm"
                data-role="rangefinder">
                <div className="rounded border border-green-950 bg-green-100 px-2 py-1.5 text-center text-green-950">
                    <div className="text-xs font-semibold">{reference} reference</div>
                    <div className="whitespace-nowrap font-mono text-2xl font-bold tabular-nums" data-role="laser-readout">{display} m</div>
                    <div className="text-xs font-medium">{step} m display step</div>
                </div>
                <div className="mt-2 flex justify-between text-xs font-medium text-slate-200">
                    <span>Rear</span><span>Front lens</span>
                </div>
                <span aria-hidden="true" className="absolute -right-1 top-1/2 h-4 w-2 -translate-y-1/2 rounded-sm bg-red-700" />
                <span aria-hidden="true" data-role="selected-reference" data-edge={referencePoint}
                    className={`absolute -bottom-1 size-2.5 rounded-full border border-white bg-indigo-600 ${front ? '-right-1' : '-left-1'}`}>
                    <span className="absolute left-1/2 top-full h-7 border-l border-dashed border-indigo-600" />
                </span>
            </div>
            <div data-role="laser-beam" data-laser-start="front"
                className="relative col-start-2 row-start-1 border-t-2 border-dashed border-red-500">
                <span aria-hidden="true" className="absolute -right-1 -top-1.5 size-2.5 rounded-full bg-red-600" />
            </div>
            <div className="col-start-3 row-start-1 flex h-36 items-start justify-center rounded-r-md border-l-2 border-slate-600 bg-slate-200 pt-2 text-sm font-semibold">Wall</div>
            <div data-role="measurement-span" data-reference={referencePoint}
                className={`relative row-start-2 mt-4 h-10 border-t-2 border-indigo-700 ${front ? 'col-start-2' : 'col-span-2 col-start-1'}`}>
                <span aria-hidden="true" className="absolute -left-px -top-2 h-4 border-l-2 border-indigo-700" />
                <span aria-hidden="true" className="absolute -right-px -top-2 h-4 border-l-2 border-indigo-700" />
                <span className="mx-auto mt-2 block text-center text-sm font-semibold text-indigo-900">Distance measured</span>
            </div>
        </figure>
    );
}

export function MeasureLaserReadingCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'referencePoint', 'bodyLengthMm', 'lensToTargetMm', 'reading']);
    if (!isLaserDistanceObservationProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected a laser reading consistent with its reference edge and display precision.');
    }

    const {reading, referencePoint} = data;
    const display = metresText(reading.millimetres, reading.decimalPlaces);
    const step = metresText(laserDisplayStepMm(reading.decimalPlaces), reading.decimalPlaces);
    return (
        <ExerciseCard title="Read the laser rangefinder">
            <RangefinderDiagram display={display} step={step} referencePoint={referencePoint} />
            {isSolutionView ? (
                <WorkedAnswer>
                    <p className="font-semibold" data-role="recorded-distance">
                        {display} m from the {referencePoint === 'front' ? 'front lens' : 'rear edge'} to the wall.
                    </p>
                    <p>The instrument records the reading to the nearest {step} m.</p>
                </WorkedAnswer>
            ) : (
                <p className="font-semibold">
                    Record the displayed distance from the marked reference to the wall in metres. Keep every decimal place.
                </p>
            )}
        </ExerciseCard>
    );
}

export const MeasureLaserReading = withConfig(MeasureLaserReadingViewSchema, MeasureLaserReadingCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<MeasureLaserReading payload={payload} />);
    };
}
