import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {spatialAdd, spatialScale} from '../../../../types/spatial-affine-objects.ts';
import type {SpatialTriple} from '../../../../types/spatial-vector-configurations.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {VectorBoundedFigure} from '../vector-bounded-figure.tsx';
import {RecoverVertexByVectorsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'recover-vertex-by-vectors';
type Payload = ViewRenderPayload<typeof id>;

export function RecoverVertexByVectorsCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    if (data.profile !== 'recover') throw new ViewValidationError(id, 'Expected one known vertex and a complete admissible directed route.');
    const a = data.vertices[0]!;
    const target = data.result;
    const coordinates = (point: SpatialTriple) => `(${point.slice(0, data.dimension).join(', ')})`;
    const correspondingEdges = {AB: 'AB', BC: 'AD', CG: 'AE'} as const;
    const given = [...data.route.slice(1), data.route[0]!].map(step => ({...step, edge: correspondingEdges[step.edge]}));
    const descriptions = given.map(step => `${step.edge} = ${step.factor} × ${coordinates(step.direction)}`);
    const direction = data.route.reduce((sum, step) => spatialAdd(sum, spatialScale(step.direction, step.factor)), [0, 0, 0] as SpatialTriple);
    return <ExerciseCard title="Recover a vertex using edge vectors">
        <p>Vertex A is at <strong className="font-mono">{coordinates(a.point)}</strong> in the {data.dimension === 2 ? 'parallelogram' : 'parallelepiped'}. Use the following directed edges:</p>
        <VectorBoundedFigure vertices={data.vertices} dimension={data.dimension} marked={given.map(step => step.edge)} />
        <ul className="list-disc space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-3 pl-8 font-mono">
            {descriptions.map(description => <li key={description}>{description}</li>)}
        </ul>
        <p>Choose and compose a route from A to {target.name}. Calculate its coordinates and check that the resulting displacement agrees with the edge constraints.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>One route is A → B → C{data.dimension === 3 ? ' → G' : ''}. Directed edge BC equals AD{data.dimension === 3 ? ' and directed edge CG equals AE' : ''}.</p>
            <p className="font-mono">A{target.name} = {data.route.map(step => `${step.factor} × ${coordinates(step.direction)}`).join(' + ')} = {coordinates(direction)}</p>
            <p className="font-mono">{target.name} = {coordinates(a.point)} + {coordinates(direction)} = <strong>{coordinates(target.point)}</strong></p>
            <p>The displacement {target.name} − A equals the sum of those directed edges. Each step uses the specified length factor and orientation.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(RecoverVertexByVectorsViewSchema, RecoverVertexByVectorsCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
