import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {ObliqueSolidFigure} from '../oblique-solid-figure.tsx';
import {prepareObliqueSolid} from '../oblique-solid-projection.ts';
import {modelBaseNames, modelName} from '../specified-solid-figures.tsx';
import {ReadObliqueDrawingViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'read-oblique-drawing';
type Payload = ViewRenderPayload<typeof id>;

export function ReadObliqueDrawingCore({payload}: {payload: Payload}) {
    const {problem: {data}, seed, isSolutionView} = payload;
    const drawing = prepareObliqueSolid(data, seed, id);
    const [base, upper] = modelBaseNames(data);
    const hidden = drawing.faces.filter(face => !face.visible).map(face => face.vertexIds.join('–'));
    return <ExerciseCard title="Read an oblique drawing">
        <p>Identify the solid. Use its corner labels to name its base or bases and each face hidden from view.</p>
        <ObliqueSolidFigure drawing={drawing} highlightBases={isSolutionView} />
        <p>The arrow shows vertical in the solid. Solid lines show visible edges and dashed lines show hidden edges.</p>
        {isSolutionView && <WorkedAnswer>
            <p data-role="oblique-identified-solid">The figure is a <strong>{modelName(data)}</strong>.</p>
            {data.elevation.kind === 'apex'
                ? <p>The blue outline marks base {base}. Its side faces meet at apex {data.elevation.vertexId}.</p>
                : <p>The blue outlines mark bases {base} and {upper}. The bases are congruent and parallel.</p>}
            <p data-role="oblique-hidden-faces">The hidden faces are {hidden.join(', ')}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(ReadObliqueDrawingViewSchema, ReadObliqueDrawingCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
