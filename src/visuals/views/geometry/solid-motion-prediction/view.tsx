import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSolidRigidMotionProblem} from '../../../../types/problem-guards/solid-rigid-motion.ts';
import type {SolidMotionArrow, SolidMotionPoint, SolidRigidMotion, SolidRigidMotionProblem} from '../../../../types/solid-rigid-motion.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {SolidMotionDiagram} from '../solid-motion-diagram.tsx';
import {SolidMotionPredictionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'solid-motion-prediction';
type Payload = ViewRenderPayload<typeof VIEW_ID>;

function tuple(point: SolidMotionPoint): string {
    return '(' + point.map(value => String(value).replace('-', '−')).join(', ') + ')';
}

function coordinate(value: number): string {
    return String(value).replace('-', '−');
}

function facing({tail, tip}: SolidMotionArrow): string {
    const axis = tail[0] === tip[0] ? 'y' : 'x';
    const index = axis === 'x' ? 0 : 1;
    return (tip[index] > tail[index] ? '+' : '−') + axis;
}

function instruction(motion: SolidRigidMotion): string {
    switch (motion.kind) {
        case 'rotation':
            return `Turn the solid 90° ${motion.quarterTurn === 1 ? 'counterclockwise' : 'clockwise'} as viewed from above.
                Use the vertical axis through x = ${coordinate(motion.axisThrough[0])}, y = ${coordinate(motion.axisThrough[1])}.`;
        case 'reflection':
            return `Reflect the solid in the vertical mirror plane ${motion.axis} = ${coordinate(motion.coordinate)}.`;
        case 'translation':
            return `Move the solid by ${tuple(motion.displacement)} in the (x, y, z) directions.`;
    }
}

function reasoning({motion, original: {arrow: {tail}}, image: {arrow}}: SolidRigidMotionProblem): string {
    switch (motion.kind) {
        case 'rotation': {
            const [axisX, axisY] = motion.axisThrough;
            const oldOffset = tuple([tail[0] - axisX, tail[1] - axisY, 0]);
            const newOffset = tuple([arrow.tail[0] - axisX, arrow.tail[1] - axisY, 0]);
            return `The horizontal offset from the axis turns from ${oldOffset} to ${newOffset}. The height stays the same.
                Both arrow endpoints make the same quarter turn, so the arrow faces ${facing(arrow)}.`;
        }
        case 'reflection': {
            const index = motion.axis === 'x' ? 0 : 1;
            return `The tail moves to the opposite side of the mirror, still ${Math.abs(tail[index] - motion.coordinate)} units from it.
                The other two coordinates stay fixed. The arrow's ${motion.axis} direction reverses, so it faces ${facing(arrow)}.`;
        }
        case 'translation':
            return `Add ${tuple(motion.displacement)} to both arrow endpoints. Their difference stays the same,
                so the arrow still faces ${facing(arrow)}.`;
    }
}

export function SolidMotionPredictionCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isSolidRigidMotionProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one exact three-dimensional image of a solid and its arrow.');
    }
    const {original, motion, image} = data;
    return <main className="w-[820px] max-w-full space-y-3 rounded-lg border border-slate-200 bg-white p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Predict the arrow’s motion</h1>
        <p>Start with the arrow tail at {tuple(original.arrow.tail)}, facing {facing(original.arrow)}. {instruction(motion)}</p>
        <div className={isSolutionView ? 'grid gap-3 sm:grid-cols-2' : 'max-w-[550px]'}>
            <SolidMotionDiagram solid={original} motion={motion} initial />
            {isSolutionView && <SolidMotionDiagram solid={image} motion={motion} initial={false} />}
        </div>
        {isSolutionView ? <section data-role="motion-proof" className="space-y-1 rounded-md bg-amber-50 p-3">
            <h2 className="font-semibold">Tail at {tuple(image.arrow.tail)}, facing {facing(image.arrow)}</h2>
            <p>{reasoning(data)}</p>
        </section> : <p>Where will the arrow tail be, and which way will the arrow face? Explain using the motion shown.</p>}
    </main>;
}

const View = withConfig(SolidMotionPredictionViewSchema, SolidMotionPredictionCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
