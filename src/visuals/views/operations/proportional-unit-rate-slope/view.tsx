import {createRoot} from 'react-dom/client';
import {isSignedProportionalLineProblem} from '../../../../types/problem-guards/grade-08-proportional-line.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ProportionalLineExercise} from '../proportional-line-rendering.tsx';
import {ProportionalUnitRateSlopeViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'proportional-unit-rate-slope';
export function ProportionalUnitRateSlopeCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isSignedProportionalLineProblem(data)) {
        throw new ViewValidationError(id, 'The direct proportional relationship does not contain its signed coordinate evidence.');
    }
    return <ProportionalLineExercise data={data} solved={payload.isSolutionView} graphing={false} />;
}
const View = withConfig(ProportionalUnitRateSlopeViewSchema, ProportionalUnitRateSlopeCore);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<View payload={payload} />);
    };
}
