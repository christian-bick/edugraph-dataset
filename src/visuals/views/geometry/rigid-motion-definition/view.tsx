import {createRoot} from 'react-dom/client';
import type {PlaneMotion, PlaneCoordinatePair} from '../../../../types/geometry-problems.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {describeMotion, formatPoint, MotionDiagram} from '../plane-motion-rendering.tsx';
import {RigidMotionDefinitionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'rigid-motion-definition'>;
function Definition({motion}: {motion: PlaneMotion}) {
    switch (motion.kind) {
        case 'rotation': return <p>Fix a center O and a directed turn. For any P ≠ O, choose P′ on the circle
            centered at O through P so the directed angle from OP to OP′ equals the turn. Then OP = OP′.
            The center O maps to itself.</p>;
        case 'reflection': return <p>Fix a mirror line m. A point on m stays fixed. If P is off m, its image P′
            lies on the other side of m, with m perpendicular to PP′ and passing through its midpoint.
            Thus m is the perpendicular bisector of PP′.</p>;
        case 'translation': return <p>Fix one directed displacement. Every segment from P to P′ has that
            length and direction. For a nonzero displacement these segments are parallel and oriented the same
            way. A zero displacement fixes every point.</p>;
        case 'dilation': return <p>Fix a center O and a positive scale factor. For P ≠ O, put P′ on ray OP
            so that OP′ is the scale factor times OP. The center stays fixed.</p>;
    }
}

function RigidMotionDefinition({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    const trial = data.trials[0]!, motion = trial.motions[0]!;
    const inputs = trial.stages[0]!, images = trial.stages[1]!;
    const offAxis = inputs.findIndex(([x, y], i) => x !== images[i]![0] || y !== images[i]![1]);
    const index = Math.max(offAxis, 0);
    const point = inputs[index]!, image = images[index]!;
    const center = [0, 0] as const;
    const label = motion.kind === 'rotation' ? 'Radii and directed angle'
        : motion.kind === 'reflection' ? 'Point and reflected image' : 'Point and translated image';
    const points: readonly PlaneCoordinatePair[] = motion.kind === 'rotation' ? [point, center, image] : [point, image];
    const prompt = motion.kind === 'rotation' ? 'Use a circle, equal radii and a directed angle. Say what happens at the center.'
        : motion.kind === 'reflection' ? 'Use the mirror line and the segment joining a point to its image. Say what happens on the line.'
            : 'Use the segments from points to their images. Describe the common distance and direction.';

    return <ExerciseCard title={`Develop a geometric definition of ${motion.kind}`}>
        <p>{describeMotion(motion)}. In the example, P{formatPoint(point)} maps to P′{formatPoint(image)}.</p>
        <MotionDiagram points={points} shape={motion.kind === 'rotation' ? 'angle' : 'segment'} label={label}
            names={motion.kind === 'rotation' ? ['P', 'O', 'P′'] : ['P', 'P′']}
            mirror={motion.kind === 'reflection' ? motion.axis : undefined} />
        <p>Write a definition that determines the image of every point. {prompt}</p>
        {payload.isSolutionView && <WorkedAnswer><Definition motion={motion} /></WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(RigidMotionDefinitionViewSchema, RigidMotionDefinition);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
