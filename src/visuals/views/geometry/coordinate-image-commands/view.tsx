import {createRoot} from 'react-dom/client';
import type {PlaneCoordinatePair, PlaneMotion} from '../../../../types/geometry-problems.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {CoordinateImageGrid, imageCommand, imageTrial, vertexName} from '../coordinate-image-task.tsx';
import {describeMotion, formatPoint} from '../plane-motion-rendering.tsx';
import {CoordinateImageCommandsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'coordinate-image-commands';
function Workspace({source, motion}: {source: readonly PlaneCoordinatePair[]; motion: PlaneMotion}) {
    const bound = Math.max(12, ...source.flat().map(number => Math.ceil(Math.abs(number)) + 1));
    return <div className="flex items-start gap-4">
        <div className="w-80 max-w-[50%]">
            <CoordinateImageGrid source={source} motion={motion} bound={bound} />
        </div>
        <section className="min-w-0 flex-1 space-y-3 rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm">
            <h2 className="font-semibold">Coordinate tool</h2>
            <p className="rounded border border-blue-200 bg-white p-2 text-blue-900">Rotate · Reflect · Translate · Dilate</p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 rounded bg-white p-2">
                <dt className="font-semibold">Source entries</dt>
                <dd className="font-mono">A (__, __) · B (__, __) · C (__, __)</dd>
                <dt className="font-semibold">Command</dt><dd className="border-b border-slate-400" />
                <dt className="font-semibold">Image of A</dt><dd className="font-mono">A′ (__, __)</dd>
            </dl>
        </section>
    </div>;
}

export function CoordinateImageCommandsCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {motion, source, image} = imageTrial(VIEW_ID, payload.problem.data);
    const points = (values: readonly PlaneCoordinatePair[], mark: string) => values.map((point, index) =>
        `${vertexName(index)}${mark} ${formatPoint(point)}`).join(' · ');
    const answer = payload.isSolutionView;
    return <ExerciseCard title="Construct the coordinate image digitally">
        <p>{describeMotion(motion)}. Use a coordinate tool to enter the source vertices and run the matching command.
            Record the command and check where A goes.</p>
        <p className="font-semibold">Source vertices {points(source, '')}</p>
        {answer ? <>
            <div className="grid grid-cols-2 gap-3">
                <figure>
                    <figcaption className="mb-1 font-semibold">Source triangle</figcaption>
                    <CoordinateImageGrid source={source} motion={motion} bound={16} />
                </figure>
                <figure>
                    <figcaption className="mb-1 font-semibold text-emerald-900">Image triangle</figcaption>
                    <CoordinateImageGrid source={[]} motion={motion} image={image} bound={16} />
                </figure>
            </div>
            <WorkedAnswer>
                <ol className="list-decimal space-y-2 pl-5">
                    <li>Enter {points(source, '')} and join them in order.</li>
                    <li><code>{imageCommand(motion)}</code></li>
                    <li>Read {points(image, '′')} and join the image vertices.</li>
                </ol>
                <p className="mt-2">Applying the command to A {formatPoint(source[0]!)} gives A′ {formatPoint(image[0]!)}.</p>
            </WorkedAnswer>
        </> : <Workspace source={source} motion={motion} />}
    </ExerciseCard>;
}

const CoordinateImageCommands = withConfig(CoordinateImageCommandsViewSchema, CoordinateImageCommandsCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<CoordinateImageCommands payload={payload} />);
};
