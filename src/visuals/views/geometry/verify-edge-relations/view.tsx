import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {SpatialTriple} from '../../../../types/spatial-vector-configurations.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {VectorBoundedFigure} from '../vector-bounded-figure.tsx';
import {VerifyEdgeRelationsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'verify-edge-relations';
type Payload = ViewRenderPayload<typeof id>;

export function VerifyEdgeRelationsCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    if (data.profile === 'recover') throw new ViewValidationError(id, 'Expected two named edges of a figure.');
    const [first, second] = data.edges;
    const coordinates = (point: SpatialTriple) => `(${point.slice(0, data.dimension).join(', ')})`;
    const edges = data.edges.map(edge => edge.start.name + edge.end.name);
    const vertices = new Map(data.edges.flatMap(edge => [edge.start, edge.end]).map(vertex => [vertex.name, vertex.point]));
    const parallel = data.profile === 'parallel';
    return <ExerciseCard title={parallel ? 'Test whether two edges are parallel' : 'Test whether two edges meet at a right angle'}>
        <p>The edges of the {data.dimension === 2 ? 'quadrilateral' : 'polyhedron'} have the following endpoint coordinates.</p>
        <VectorBoundedFigure vertices={data.vertices} dimension={data.dimension} marked={edges} />
        <div className="flex flex-wrap gap-4 rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono">
            {[...vertices].map(([name, point]) => <p key={name}>{name} {coordinates(point)}</p>)}
        </div>
        <p>Find the components of edges {edges[0]} and {edges[1]}. {parallel
            ? 'Use proportionality to decide whether their distinct supporting lines are parallel.' : 'Use the dot product to decide whether the two incident edges are perpendicular.'}</p>
        {payload.isSolutionView && <WorkedAnswer>
            {data.edges.map((edge, index) => <p key={edges[index]} className="font-mono">{edges[index]} = {coordinates(edge.end.point)} − {coordinates(edge.start.point)} = {coordinates(edge.direction)}</p>)}
            {parallel ? <p>The nonzero first components require a multiplier of {second.direction[0]}/{first.direction[0]} = −1.
                {' '}{data.parallelFactor === null ? 'The second components do not have this ratio, so the supporting lines are not parallel.'
                    : 'Every component agrees with that multiplier. The lines pass through different offsets in the figure, so they are distinct and parallel.'}</p>
                : <p>The dot product is <span className="font-mono">{first.direction.slice(0, data.dimension).map((value, index) => `(${value})(${second.direction[index]})`).join(' + ')} = {data.dot}</span>.
                    {' '}{data.dot === 0 ? 'Both edges have nonzero length and share a vertex, so they are perpendicular.' : 'The product is nonzero, so the angle at the shared vertex is not a right angle.'}</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(VerifyEdgeRelationsViewSchema, VerifyEdgeRelationsCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
