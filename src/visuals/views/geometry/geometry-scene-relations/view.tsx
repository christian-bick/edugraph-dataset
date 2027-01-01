import {createRoot} from 'react-dom/client';
import type {SceneRelation} from '../../../../types/geometric-scene-features.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isGeometricSceneFeaturesProblem} from '../../../../types/problem-guards/geometric-scene-features.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ScenePaths} from '../geometric-scene-diagrams.tsx';
import {GeometrySceneRelationsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'geometry-scene-relations';
type Payload = ViewRenderPayload<typeof VIEW_ID>;
const proofs: Record<SceneRelation, readonly [claim: string, evidence: string]> = {
    parallel: ['The paths are parallel.', 'Their center lines have the same direction and stay the same distance apart. They do not meet.'],
    perpendicular: ['The paths are perpendicular.', 'The center lines meet at a right angle, shown by the small square.'],
    intersection: ['The paths intersect at an oblique angle.', 'Their center lines meet at the marked point. The opening at the crossing is not a right angle.']
};

export function GeometrySceneRelationsCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isGeometricSceneFeaturesProblem(data) || data.scene !== 'street') {
        throw new ViewValidationError(VIEW_ID, 'Expected two straight paths with their exact geometric relation.');
    }
    const [claim, evidence] = proofs[data.relation];
    return <main className="w-[660px] max-w-full space-y-3 rounded-lg border border-slate-200 bg-white p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Describe the paths</h1>
        <ScenePaths data={data} answer={isSolutionView} />
        {isSolutionView ? <section data-role="relation-answer" className="space-y-1 rounded-md bg-sky-50 p-3">
            <h2 className="text-xl font-semibold">{claim}</h2><p>{evidence}</p>
        </section> : <p>How are the center lines of paths A and B positioned relative to each other? Describe the relation in words and cite geometric evidence from the scene.</p>}
    </main>;
}

const View = withConfig(GeometrySceneRelationsViewSchema, GeometrySceneRelationsCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
