import {createRoot} from 'react-dom/client';
import {isSlopeTriangleProblem} from '../../../../types/problem-guards/slope-triangle.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ConstantSlopeExplanation} from '../slope-triangle-rendering.tsx';
import {ConstantSlopeTriangleExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'constant-slope-triangle-explanation';
export function ConstantSlopeTriangleExplanationCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isSlopeTriangleProblem(data) || data.profile !== 'similar-triangles') {
        throw new ViewValidationError(id, 'The line does not supply the required anchor or triangle witnesses.');
    }
    return <ConstantSlopeExplanation data={data} solved={payload.isSolutionView} />;
}
const View = withConfig(ConstantSlopeTriangleExplanationViewSchema, ConstantSlopeTriangleExplanationCore);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<View payload={payload} />);
    };
}
