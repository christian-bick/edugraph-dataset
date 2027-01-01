import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isEverydayChanceCaseProblem} from '../../../../types/problem-guards/everyday-chance-case.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {EverydayEventTask} from '../everyday-chance-tasks.tsx';
import {EverydayEventDescriptionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'everyday-event-description';
export function EverydayEventDescriptionCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isEverydayChanceCaseProblem(data)) throw new ViewValidationError(id, 'Expected one complete everyday chance case.');
    return <EverydayEventTask data={data} solved={payload.isSolutionView} />;
}
export const EverydayEventDescription = withConfig(EverydayEventDescriptionViewSchema, EverydayEventDescriptionCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<EverydayEventDescription payload={payload} />);
};
