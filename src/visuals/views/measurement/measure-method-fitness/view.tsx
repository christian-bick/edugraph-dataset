import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {MeasurementDecisionCard, measurementSourcePresentation, sourceValue, validateMeasurementSource} from '../measurement-source-presentation.tsx';
import {MeasureMethodFitnessViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'measure-method-fitness';

const setups = {
    'zero-aligned': {
        procedure: 'Hold the tape straight along the edge with its zero mark at one end. Read the mark at the other end.',
        finding: 'The straight tape starts at zero, so the end mark gives the length.',
        fits: true
    },
    'offset-end-reading': {
        procedure: 'Start the tape at a mark above zero. Record the end mark itself as the length.',
        finding: 'The end reading includes the starting offset. With this setup the length is the difference of the two marks.',
        fits: false
    },
    'fully-supported': {
        procedure: 'Zero the empty scale. Place each case entirely on the platform and read the display.',
        finding: 'The scale is zeroed and bears the full load of the case.',
        fits: true
    },
    'partly-supported': {
        procedure: 'Zero the empty scale. Rest one end of the case on the scale and the other on a nearby table.',
        finding: 'The table supports some of the load, so the scale reads only the part it supports.',
        fits: false
    }
} as const;

export function MeasureMethodFitnessCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    validateMeasurementSource(VIEW_ID, data);
    const words = measurementSourcePresentation(data);
    const method = data.method;
    const setup = setups[method.setup];
    const maximum = sourceValue(method.maximumHundredths, data.unit);
    const requiredMaximum = sourceValue(method.requiredMaximumHundredths, data.unit);
    const step = sourceValue(method.incrementHundredths, data.unit);
    const requiredStep = sourceValue(method.requiredIncrementHundredths, data.unit);
    const fits = method.rangeFits && method.resolutionFits && setup.fits;
    return <MeasurementDecisionCard title="Judge the proposed measurement method">
        <p>{words.methodPurpose}</p>
        <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-base">
            <p>The {words.longest} to be measured is <strong>{requiredMaximum}</strong>.</p>
            <p>The {words.resolution} is <strong>{requiredStep}</strong>.</p>
        </div>
        <dl className="grid gap-x-3 gap-y-1 rounded-lg border border-slate-200 bg-white p-3 text-base sm:grid-cols-[8rem_1fr]" data-role="proposed-method">
            <dt className="font-semibold">Range</dt><dd>Measures up to {maximum}.</dd>
            <dt className="font-semibold">Resolution</dt><dd>Smallest interval is {step}.</dd>
            <dt className="font-semibold">Setup</dt><dd>{setup.procedure}</dd>
        </dl>
        {isSolutionView ? <section className="space-y-1 rounded-lg border border-emerald-400 bg-emerald-50 p-3 text-base" data-role="method-solution">
            <p className="font-semibold">The method is {fits ? 'suitable' : 'unsuitable'}.</p>
            <p><strong>Range</strong> {maximum} {method.rangeFits ? 'covers' : 'falls short of'} {requiredMaximum}.</p>
            <p><strong>Resolution</strong> {step} is {method.resolutionFits ? 'at most' : 'coarser than'} the {requiredStep} limit.</p>
            <p><strong>Setup</strong> {setup.finding}</p>
        </section> : <p>Decide whether the method is suitable. Explain how the range, resolution, and setup affect your judgment.</p>}
    </MeasurementDecisionCard>;
}

export const MeasureMethodFitness = withConfig(MeasureMethodFitnessViewSchema, MeasureMethodFitnessCore);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<MeasureMethodFitness payload={payload} />);
    };
}
