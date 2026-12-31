import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {MeasurementDecisionCard, measurementSourcePresentation, RecordedMeasurements, sourceValue,
    validateMeasurementSource} from '../measurement-source-presentation.tsx';
import {MeasureSourceExtractionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'measure-source-extraction';

export function MeasureSourceExtractionCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    validateMeasurementSource(VIEW_ID, data);
    const words = measurementSourcePresentation(data);
    return <MeasurementDecisionCard title="Select the measurements you need">
        <p>{words.purpose}</p>
        <RecordedMeasurements data={data} highlight={isSolutionView} />
        {isSolutionView ? <section className="space-y-2 rounded-lg border border-emerald-400 bg-emerald-50 p-3" data-role="extraction-solution">
            <p>{words.objects.map(({primary}, index) =>
                `${words.items[index]} ${words.primaryLabel.toLowerCase()} is ${sourceValue(primary, data.unit)}`).join('. ')}.</p>
            <p>{words.relevance}</p>
        </section> : <p>
            Which two recorded values determine the {words.claimLabel.toLowerCase()}? Give each with its unit and explain what it measures.
        </p>}
    </MeasurementDecisionCard>;
}

export const MeasureSourceExtraction = withConfig(MeasureSourceExtractionViewSchema, MeasureSourceExtractionCore);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<MeasureSourceExtraction payload={payload} />);
    };
}
