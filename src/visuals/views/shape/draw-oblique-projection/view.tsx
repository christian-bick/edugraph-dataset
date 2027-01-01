import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {ObliqueSolidFigure} from '../oblique-solid-figure.tsx';
import {prepareObliqueSolid} from '../oblique-solid-projection.ts';
import {edgeName, modelName} from '../specified-solid-figures.tsx';
import {DrawObliqueProjectionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'draw-oblique-projection';
type Payload = ViewRenderPayload<typeof id>;

export function DrawObliqueProjectionCore({payload}: {payload: Payload}) {
    const {problem: {data}, seed, isSolutionView} = payload;
    const drawing = prepareObliqueSolid(data, seed, id);
    const front = drawing.front.vertexIds.join('–');
    const rear = new Set(drawing.offFront.map(point => point.id));
    const links = drawing.edges.filter(edge => edge.vertexIds.some(id => rear.has(id))).map(edgeName).join(', ');
    const {ray} = drawing;
    const recedingLength = ray.depthScale === 0.5 ? 'half the length' : 'the full length';
    return <ExerciseCard title="Draw an oblique projection">
        <p>Draw the {modelName(data)} with its front face {front} in true shape. Use the same drawing scale for the face and the depth gauge.</p>
        <ObliqueSolidFigure drawing={drawing} construction starter />
        <p>From each start point, draw in the receding direction shown ({Math.abs(ray.run)} units {ray.run < 0 ? 'left' : 'right'} for
            every {Math.abs(ray.rise)} units {ray.rise > 0 ? 'up' : 'down'}). Place the rear vertex at {recedingLength} of the depth gauge.</p>
        <div className="flex flex-wrap gap-2 text-base" aria-label="Rear vertex start points">
            {drawing.offFront.map(({id, startId}) => <div key={id} className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5">
                For <strong>{id}</strong> start at <strong>{startId}</strong>.
            </div>)}
        </div>
        <p>Join {links}. Use a solid line for visible edges and a dashed line for hidden edges.</p>
        {isSolutionView && <WorkedAnswer>
            <p data-role="oblique-construction-answer">Each rear vertex is {recedingLength} of the depth gauge along the receding arrow from its start point.
                The front face keeps its shape and dimensions.</p>
            <ObliqueSolidFigure drawing={drawing} construction />
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(DrawObliqueProjectionViewSchema, DrawObliqueProjectionCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
