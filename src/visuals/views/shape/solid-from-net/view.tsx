import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isPolyhedralNetProblem} from '../../../../types/problem-guards/polyhedral-net.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {NetPlanarDiagram, NetSolidDiagram} from '../polyhedral-net-diagram.tsx';
import {netBaseNames, netFaceName, netUnit, netValue, netVertexName} from '../polyhedral-net-format.tsx';
import {SolidFromNetViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'solid-from-net';
const structures = {
    'rectangular-prism': ['rectangular prism', 'Six rectangular faces meet in three opposite pairs.'],
    'triangular-prism': ['triangular prism', 'Two congruent triangles cap a band of three rectangular faces.'],
    'triangular-pyramid': ['triangular pyramid', 'Three triangular sides meet above a triangular base at one apex.'],
    'rectangular-pyramid': ['rectangular pyramid', 'Four triangular sides meet above the rectangular base at one apex.']
} as const;

export function SolidFromNetCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, seed, isSolutionView} = payload;
    if (!isPolyhedralNetProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected one connected net with an exact closed-solid witness.');
    const [name, reason] = structures[data.solidKind];
    const {solidEdgeId, incidences: [first, second]} = data.net.cutSeams[0];
    const edge = data.solid.edges.find(({edgeId}) => edgeId === solidEdgeId)!;
    const [start, end] = edge.vertexIds.map(id => netVertexName(data, id));
    const reference = data.net.faces[0];
    const referenceSide = netBaseNames(data, reference).join('');
    return <main className="w-[720px] max-w-full rounded-xl bg-white p-5 font-sans text-slate-900">
        <p className="text-xl font-semibold">What solid will this net form? Use the shapes and counts of the faces and explain which edges join.</p>
        <NetPlanarDiagram data={data} solved={false} />
        <p className="mb-3 text-sm text-slate-700">Side {referenceSide} measures {netValue(reference.measure.base)} {netUnit(data)}.</p>
        {isSolutionView && <section className="rounded-lg border border-emerald-300 bg-emerald-50 p-3" aria-label="Folded solid">
            <p className="text-lg"><strong>{name[0]!.toUpperCase() + name.slice(1)}.</strong> {reason}</p>
            <p className="mt-1">On folding, edge {start}{end} of {netFaceName(data, first.faceId)} and edge {start}{end} of {netFaceName(data, second.faceId)}
                {' '}become one shared edge.</p>
            <NetSolidDiagram data={data} seed={seed} />
        </section>}
    </main>;
}

const SolidFromNet = withConfig(SolidFromNetViewSchema, SolidFromNetCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<SolidFromNet payload={payload} />);
};
