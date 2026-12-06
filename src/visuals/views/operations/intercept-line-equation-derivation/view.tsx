import {createRoot} from 'react-dom/client';
import {isSlopeTriangleProblem} from '../../../../types/problem-guards/slope-triangle.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {SlopeEquationDerivation} from '../slope-triangle-rendering.tsx';
import {InterceptLineEquationDerivationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'intercept-line-equation-derivation';
export function InterceptLineEquationDerivationCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isSlopeTriangleProblem(data) || data.profile !== 'with-intercept') {
        throw new ViewValidationError(id, 'The line does not supply the required anchor or triangle witnesses.');
    }
    return <SlopeEquationDerivation data={data} solved={payload.isSolutionView} throughOrigin={false} />;
}
const View = withConfig(InterceptLineEquationDerivationViewSchema, InterceptLineEquationDerivationCore);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<View payload={payload} />);
    };
}
