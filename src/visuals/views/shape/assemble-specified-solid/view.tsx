import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isDimensionedSolidModelProblem} from '../../../../types/problem-guards/dimensioned-solid-model.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {SpecifiedSolidAssembly} from '../specified-solid-assembly.tsx';
import {AssembleSpecifiedSolidViewSchema, type AssembleSpecifiedSolidViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const id = 'assemble-specified-solid';
export function AssembleSpecifiedSolidCore({config, payload}: {config: AssembleSpecifiedSolidViewConfig; payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    const {medium} = config;
    if (medium !== 'digital' && medium !== 'sticks') throw new ViewValidationError(id, 'Choose a digital or stick assembly medium.');
    if (!isDimensionedSolidModelProblem(data)) throw new ViewValidationError(id, 'Expected one exact dimensioned solid and all its components.');
    return <SpecifiedSolidAssembly data={data} medium={medium} solved={payload.isSolutionView} seed={payload.seed} />;
}
export const AssembleSpecifiedSolid = withConfig(AssembleSpecifiedSolidViewSchema, AssembleSpecifiedSolidCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<AssembleSpecifiedSolid payload={payload} />);
};
