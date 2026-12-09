import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {formatPoint, MotionDiagram} from '../plane-motion-rendering.tsx';
import {PlaneSimilarityDecisionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'plane-similarity-decision'>;
const View = withConfig(PlaneSimilarityDecisionViewSchema, ({payload}: {payload: Payload}) => {
    const {source, image, sourceSquared, imageSquared, similarity} = payload.problem.data;
    const unit = Math.floor(92 / Math.max(...[...source, ...image].flat().map(Math.abs)));
    const from = [...sourceSquared].sort((a, b) => a - b);
    const to = [...imageSquared].sort((a, b) => a - b);
    return <ExerciseCard title="Decide whether the figures are similar">
        <p>These triangles are shown on the same scale. The labeled correspondence is A to J, B to K and C to L.</p>
        <div className="flex gap-3">
            <MotionDiagram points={source} shape="polygon" label="Triangle ABC" unit={unit} names={['A', 'B', 'C']} />
            <MotionDiagram points={image} shape="polygon" label="Triangle JKL" unit={unit} names={['J', 'K', 'L']} />
        </div>
        <p>{source.map((point, i) => 'ABC'[i] + ' ' + formatPoint(point)).join(' · ')}<br />
            {image.map((point, i) => 'JKL'[i] + ' ' + formatPoint(point)).join(' · ')}</p>
        <p>Give a similarity that maps the triangles, or explain why every such map fails.</p>
        {payload.isSolutionView && <WorkedAnswer>
            {similarity ? <>
                <p>Dilate about the origin by scale factor {similarity.scale}. Rotate {90 * similarity.quarterTurns}°
                    counterclockwise about the origin, then translate by {formatPoint(similarity.translation)}.</p>
                <p>The resulting points are J {formatPoint(image[0])}, K {formatPoint(image[1])} and L {formatPoint(image[2])}.
                    {' '}{similarity.scale === 1 ? 'The scale factor is one, so the triangles are congruent as well as similar.'
                        : 'Every length is multiplied by the same factor and the rigid motions preserve angles.'}</p>
            </> : <>
                <p>The sorted lists of squared side lengths are {from.join(', ')} and {to.join(', ')}.
                    Any similarity multiplies them by one fixed positive factor and preserves their order.</p>
                <p>The largest squared lengths have ratio {to[2]}/{from[2]}, while the smallest have ratio
                    {' '}{to[0]}/{from[0]}. These differ, ruling out any similarity.</p>
            </>}
        </WorkedAnswer>}
    </ExerciseCard>;
});
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
