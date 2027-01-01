import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isShapeModelDissectionProblem} from '../../../../types/problem-guards/shape-model-dissection.ts';
import type {ShapeModelDissectionProblem} from '../../../../types/shape-model-dissection.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {AssembledInvestigationTiles, ConnectedInvestigationNet, DetachedInvestigationFaces, faceContactExplanation,
    SeparatedInvestigationTiles, tileContactExplanation} from '../model-investigation-flat.tsx';
import {AssembledInvestigationBox, AssembledInvestigationCubes, SeparatedInvestigationCubes,
    SeparatedInvestigationSticks} from '../model-investigation-solid.tsx';
import {type ShapeExamineModelViewConfig, ShapeExamineModelViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'shape-examine-model';
type Medium = NonNullable<ShapeExamineModelViewConfig['material']>;

function acceptsMedium(data: ShapeModelDissectionProblem, medium: Medium): boolean {
    switch (data.model) {
        case 'tiles': return medium === 'pattern-blocks' || medium === 'digital-tool';
        case 'cubes': return medium === 'physical-cubes' || medium === 'digital-tool';
        case 'boundary': return medium === 'geometric-net' || medium === 'geometry-sticks';
    }
}

function InvestigationWorkspace({data, medium, solved}: {
    data: ShapeModelDissectionProblem;
    medium: Medium;
    solved: boolean;
}) {
    const digital = medium === 'digital-tool';
    const assembled = data.model === 'tiles'
        ? <AssembledInvestigationTiles data={data} digital={digital} />
        : data.model === 'cubes'
            ? <AssembledInvestigationCubes data={data} digital={digital} />
            : <AssembledInvestigationBox data={data} stickFrame={medium === 'geometry-sticks'} />;
    const net = data.model === 'boundary' && medium === 'geometric-net' ? <ConnectedInvestigationNet data={data} /> : null;
    const parts = !solved ? null : data.model === 'tiles'
        ? <SeparatedInvestigationTiles data={data} digital={digital} solved={solved} />
        : data.model === 'cubes'
            ? <SeparatedInvestigationCubes data={data} digital={digital} solved={solved} />
            : medium === 'geometric-net' ? <DetachedInvestigationFaces data={data} /> : <SeparatedInvestigationSticks data={data} />;
    const explanation = data.model === 'tiles' ? tileContactExplanation(data)
        : data.model === 'cubes'
            ? 'The marked cubes shared an entire square face. The highlighted faces fit together at the join.'
            : medium === 'geometric-net'
                ? faceContactExplanation(data)
                : 'The three highlighted stick ends met at the same marked corner joint.';

    return (
        <div className={digital ? 'space-y-3 rounded-xl border border-sky-300 bg-sky-50 p-3' : 'space-y-3'}
            data-role={digital ? 'investigation-workspace' : undefined}>
            {digital && (
                <header className="overflow-hidden rounded-lg border border-sky-300" data-role="dissection-tool-settings">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-sky-900 px-3 py-2 text-white">
                        <h2 className="font-bold">Geometry workspace</h2>
                        <span className="text-sm">{solved ? 'Assembled and separated views' : 'Assembled view'}</span>
                    </div>
                    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 bg-white px-3 py-2 text-sm">
                        <dt className="font-semibold">Tool</dt><dd className="font-mono">Separate parts</dd>
                        <dt className="font-semibold">Selection</dt><dd>{data.model === 'tiles' ? 'Joined tiles' : 'Joined unit cubes'}</dd>
                        <dt className="font-semibold">Preview</dt><dd>{solved ? 'Separated model displayed' : 'Original model with marked join'}</dd>
                    </dl>
                </header>
            )}
            <div className={parts || net ? 'grid items-start gap-3 min-[640px]:grid-cols-2' : 'mx-auto max-w-[420px]'}>
                <div className="space-y-2">
                    <figure className="rounded-lg border border-slate-200 bg-white p-2 text-center">
                        <figcaption className="font-semibold">Assembled model</figcaption>
                        {assembled}
                    </figure>
                    {parts && net}
                </div>
                {parts ?? net}
            </div>
            {solved && (
                <p className="rounded-lg bg-emerald-50 p-3 font-semibold leading-relaxed text-emerald-950" data-role="contact-explanation">
                    {explanation}
                </p>
            )}
        </div>
    );
}

export function ShapeExamineModelCore({payload, config}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
    config: ShapeExamineModelViewConfig;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'model']);
    if (!isShapeModelDissectionProblem(data) || !config.material || !acceptsMedium(data, config.material)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one complete assembled model and its exact geometric contact in the selected material.');
    }

    return (
        <main className="w-[760px] max-w-full space-y-3 rounded-xl bg-white p-5 font-sans text-slate-900">
            <h1 className="text-center text-xl font-bold">Investigate the marked join.</h1>
            {!isSolutionView && (
                <p className="text-center">{config.material === 'digital-tool' ? 'Predict what the Separate parts tool will reveal.' : 'Imagine taking the model apart.'}
                    {' '}Sketch or describe the pieces that meet at the mark and explain how they touch.</p>
            )}
            <InvestigationWorkspace data={data} medium={config.material} solved={isSolutionView} />
        </main>
    );
}

export const ShapeExamineModel = withConfig(ShapeExamineModelViewSchema, ShapeExamineModelCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ShapeExamineModel payload={payload} />);
    };
}
