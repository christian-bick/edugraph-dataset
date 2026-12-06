import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSignedAffineQuantityProblem} from '../../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {SignedAffineModel} from '../signed-affine-quantity-display.tsx';
import {SignedAffineModelConstructionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'signed-affine-model-construction';

export function SignedAffineModelConstructionCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    if (!isSignedAffineQuantityProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected a checked signed affine law.');
    }
    return <SignedAffineModel data={data} solved={payload.isSolutionView} />;
}

export const SignedAffineModelConstruction = withConfig(SignedAffineModelConstructionViewSchema, SignedAffineModelConstructionCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<SignedAffineModelConstruction payload={payload} />);
    };
}
