import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import type {PlaneCoordinatePair, PlaneMotion, PlaneReflectionAxis} from '../../../../types/geometry-problems.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {applyCoordinateImage, CoordinateImageGrid, enteredPoints, imageCommand, imageTrial, vertexName} from '../coordinate-image-task.tsx';
import {describeMotion, formatPoint} from '../plane-motion-rendering.tsx';
import {CoordinateImageCommandsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'coordinate-image-commands';
const inputClass = 'rounded border border-slate-400 bg-white px-2 py-1 text-slate-900';
const mirrors: readonly PlaneReflectionAxis[] = ['x', 'y', 'y=x', 'y=-x'];

function enteredMotion(kind: string, value: string): PlaneMotion | undefined {
    if (kind === 'dilation' && (value === '0.5' || value === '2')) return {kind, scale: value === '2' ? 2 : 0.5};
    if (kind === 'rotation' && (value === '90' || value === '180' || value === '270')) {
        return {kind, quarterTurns: value === '90' ? 1 : value === '180' ? 2 : 3};
    }
    if (kind === 'reflection' && mirrors.includes(value as PlaneReflectionAxis)) return {kind, axis: value as PlaneReflectionAxis};
    if (kind === 'translation') {
        const [offset] = enteredPoints([value]) ?? [];
        return offset ? {kind, offset} : undefined;
    }
    return undefined;
}

const options: Readonly<Record<string, readonly string[]>> = {
    dilation: ['0.5', '2'], rotation: ['90', '180', '270'], reflection: mirrors
};
const labels: Readonly<Record<string, string>> = {dilation: 'Scale factor about O', rotation: 'Counterclockwise angle about O (°)',
    reflection: 'Mirror line', translation: 'Horizontal and vertical offsets'};

function Workspace({source, motion}: {source: readonly PlaneCoordinatePair[]; motion: PlaneMotion}) {
    const [values, changeValues] = useState(['', '', '']);
    const [tool, selectTool] = useState('');
    const [parameter, changeParameter] = useState('');
    const [calculation, setCalculation] = useState<{points: readonly PlaneCoordinatePair[]; command: PlaneMotion}>();
    const [message, showMessage] = useState('');
    const edit = (operation: () => void) => {
        operation();
        setCalculation(undefined);
        showMessage('');
    };
    const run = () => {
        const points = enteredPoints(values);
        const command = enteredMotion(tool, parameter);
        if (!points || !command) {
            showMessage('Enter three distinct coordinate pairs and complete the transformation command.');
            return;
        }
        setCalculation({points, command});
        showMessage('Image plotted. Verify its first vertex against A and the stated transform.');
    };
    const image = calculation && applyCoordinateImage(calculation.points, calculation.command);
    const bound = Math.max(12, ...[...(calculation?.points ?? source), ...(image ?? [])].flat().map(number => Math.ceil(Math.abs(number)) + 1));
    return <div className="flex items-start gap-4">
        <div className="w-80 max-w-[50%]">
            <CoordinateImageGrid source={calculation?.points ?? source} image={image} motion={calculation?.command ?? motion} bound={bound} />
        </div>
        <div className="min-w-0 flex-1 space-y-3 rounded-lg border border-slate-300 bg-slate-50 p-3">
            <div className="grid grid-cols-[auto_1fr] items-center gap-2">
                {values.map((entry, index) => <label key={index} className="contents">
                    <span className="font-semibold">{vertexName(index)}</span>
                    <input type="text" aria-label={`Coordinates for ${vertexName(index)}`} className={inputClass} value={entry}
                        onChange={event => edit(() => changeValues(previous =>
                            previous.map((value, row) => row === index ? event.target.value : value)))} />
                </label>)}
            </div>
            <label className="block font-semibold">Transformation command
                <select className={`block w-full ${inputClass}`} value={tool}
                    onChange={event => edit(() => { selectTool(event.target.value); changeParameter(''); })}>
                    <option value="">Choose a tool</option>
                    <option value="rotation">Rotate</option><option value="reflection">Reflect</option>
                    <option value="translation">Translate</option><option value="dilation">Dilate</option>
                </select>
            </label>
            {tool && <label className="block font-semibold">{labels[tool]}
                {tool === 'translation'
                    ? <input className={`block w-full ${inputClass}`} value={parameter}
                        onChange={event => edit(() => changeParameter(event.target.value))} />
                    : <select className={`block w-full ${inputClass}`} value={parameter}
                        onChange={event => edit(() => changeParameter(event.target.value))}>
                        <option value="">Choose a value</option>
                        {options[tool]?.map(value => <option key={value}>{value}</option>)}
                    </select>}
            </label>}
            <button type="button" className="rounded bg-blue-800 px-3 py-1.5 font-semibold text-white" onClick={run}>Run command</button>
            {message && <p role="status">{message}</p>}
            {image && <p data-role="calculated-image">{image.map((point, index) =>
                `${vertexName(index)}′ ${formatPoint(point)}`).join(' · ')}</p>}
        </div>
    </div>;
}

export function CoordinateImageCommandsCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {motion, source, image} = imageTrial(VIEW_ID, payload.problem.data);
    const points = (values: readonly PlaneCoordinatePair[], mark: string) => values.map((point, index) =>
        `${vertexName(index)}${mark} ${formatPoint(point)}`).join(' · ');
    const answer = payload.isSolutionView;
    return <ExerciseCard title="Construct the coordinate image digitally">
        <p>{describeMotion(motion)}. Enter the source vertices, choose the matching command and run it. Then check where A goes.</p>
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
        </> : <Workspace key={payload.seed} source={source} motion={motion} />}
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
