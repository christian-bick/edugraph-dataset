import {createRoot} from 'react-dom/client';
import type {FacadeFeature, SceneSolidFeature} from '../../../../types/geometric-scene-features.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isGeometricSceneFeaturesProblem} from '../../../../types/problem-guards/geometric-scene-features.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {SceneFacade, SceneObjects} from '../geometric-scene-diagrams.tsx';
import {GeometrySceneNamingViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'geometry-scene-naming';
type Payload = ViewRenderPayload<typeof VIEW_ID>;
const explanations: Record<FacadeFeature | SceneSolidFeature, readonly [name: string, evidence: string]> = {
    point: ['Point', 'The mark gives the exact location of the handrail fastening. A point has no length, width, or height.'],
    line: ['Line', 'The eave gives one straight direction. The arrows show the line continues indefinitely in both directions.'],
    'line-segment': ['Line segment', 'The straight handrail has two fixed endpoints, shown by the two dots.'],
    angle: ['Angle', 'Two sloping roof edges meet at the peak. The arc marks the opening between their directions.'],
    plane: ['Plane', 'The flat front face gives part of a plane. In the geometric model, that flat surface continues in every direction.'],
    prism: ['Rectangular prism', 'The locker has two matching, parallel rectangular bases joined by flat rectangular faces.'],
    cylinder: ['Cylinder', 'The bollard has two matching, parallel circular bases joined by one curved surface.']
};

export function GeometrySceneNamingCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isGeometricSceneFeaturesProblem(data) || data.scene === 'street') {
        throw new ViewValidationError(VIEW_ID, 'Expected one marked feature in a building or object scene.');
    }
    const [name, evidence] = explanations[data.feature];
    return <main className="w-[660px] max-w-full space-y-3 rounded-lg border border-slate-200 bg-white p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Name the marked feature</h1>
        {data.scene === 'facade' ? <SceneFacade data={data} /> : <SceneObjects data={data} />}
        {isSolutionView ? <section data-role="feature-answer" className="space-y-1 rounded-md bg-amber-50 p-3">
            <h2 className="text-xl font-semibold">{name}</h2><p>{evidence}</p>
        </section> : <p>What geometric name fits the highlighted mark or object?</p>}
    </main>;
}

const View = withConfig(GeometrySceneNamingViewSchema, GeometrySceneNamingCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
