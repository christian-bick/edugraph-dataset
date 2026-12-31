import {createRoot} from 'react-dom/client';
import type {PlaneCoordinatePair, PlaneGridResizePolygon} from '../../../../types/geometry-problems.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isPlaneGridResizingProblem, planeGridResizeSize} from '../../../../types/problem-guards/plane-grid-resizing.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {polygonPoints} from '../../measure/volume-unit-cube-helpers.ts';
import {type ShapeResizeOnGridViewConfig, ShapeResizeOnGridViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'shape-resize-on-grid';
const pitch = 20;
const inset = 12;
const gridWidth = planeGridResizeSize * pitch;
const outer = inset * 2 + gridWidth;
const gridPath = Array.from({length: planeGridResizeSize + 1}, (_, index) => {
    const position = inset + index * pitch;
    return `M${position} ${inset}v${gridWidth} M${inset} ${position}h${gridWidth}`;
}).join(' ');

const project = ([x, y]: PlaneCoordinatePair) => ({x: inset + x * pitch, y: inset + (planeGridResizeSize - y) * pitch});

function ResizeGrid({anchor, outline, image, highlight}: {
    anchor: PlaneCoordinatePair;
    outline?: PlaneGridResizePolygon;
    image: boolean;
    highlight: boolean;
}) {
    const label = image ? (outline ? 'Resized outline' : 'Drawing grid') : 'Original outline';
    const outlineColor = image ? '#047857' : '#1d4ed8';
    const fixed = project(anchor);
    const adjoining = outline ? project(outline[1]) : undefined;

    return (
        <figure className="min-w-0 rounded-xl border border-slate-300 bg-white p-3 text-center">
            <figcaption className="mb-1 font-bold">{label}</figcaption>
            <svg viewBox={`0 0 ${outer} ${outer}`} className="mx-auto w-full max-w-[344px]" role="img"
                aria-label={`${label} on an unnumbered square grid with a marked corner`}
                data-grid={image ? 'resized' : 'original'}>
                <path d={gridPath} stroke="#cbd5e1" strokeWidth="1" fill="none" />
                {outline && (
                    <polygon points={polygonPoints(outline.map(project))} stroke={outlineColor}
                        strokeWidth="3" strokeLinejoin="round" fill={outlineColor} fillOpacity=".08"
                        data-role={image ? 'resized-outline' : 'original-outline'} />
                )}
                {highlight && adjoining && (
                    <line x1={fixed.x} y1={fixed.y} x2={adjoining.x} y2={adjoining.y} stroke="#b45309"
                        strokeWidth="4" strokeLinecap="round" data-role="corresponding-side" />
                )}
                <circle cx={fixed.x} cy={fixed.y} r="5.5" stroke="white" strokeWidth="1.5" fill="#b45309" data-role="fixed-corner" />
            </svg>
        </figure>
    );
}

export function ShapeResizeOnGridCore({payload}: {
    config: ShapeResizeOnGridViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'gridSize', 'source', 'anchor', 'factor', 'image']);
    if (!isPlaneGridResizingProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one integral outline and its exact resized image about the marked corner.');
    }

    const enlarging = data.factor === 2;
    const instruction = enlarging ? 'Double every side length.' : 'Halve every side length.';

    return (
        <main className="w-[820px] max-w-full space-y-4 rounded-2xl bg-slate-50 p-6 font-sans text-slate-900">
            <h1 className="text-center text-xl font-bold">
                {enlarging ? 'Enlarge the outline by a factor of 2' : 'Reduce the outline by a factor of 1/2'}
            </h1>
            <p className="text-center text-lg">
                {instruction}{' '}
                {isSolutionView
                    ? 'The marked corner stays fixed, and the outline faces the same way.'
                    : 'Draw the new outline from the marked corner on the empty grid. Keep it facing the same way.'}
            </p>
            <div className="grid gap-3 min-[640px]:grid-cols-2">
                <ResizeGrid anchor={data.anchor} outline={data.source} image={false} highlight={isSolutionView} />
                <ResizeGrid anchor={data.anchor} outline={isSolutionView ? data.image : undefined} image highlight={isSolutionView} />
            </div>
            {isSolutionView && (
                <p className="rounded-lg bg-emerald-50 p-4 text-emerald-950" data-role="resize-explanation">
                    {enlarging
                        ? 'The highlighted side spans twice as many grid squares on the resized outline. All other sides double too.'
                        : 'The highlighted side spans half as many grid squares on the resized outline. All other sides halve too.'}
                </p>
            )}
        </main>
    );
}

export const ShapeResizeOnGrid = withConfig(ShapeResizeOnGridViewSchema, ShapeResizeOnGridCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ShapeResizeOnGrid payload={payload} />);
    };
}
