import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isAlgebraVariableUseProblem} from '../../../../types/problem-guards/algebra-variable-use.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {VariableRoleAnswer, VariableRoleSituation} from '../algebra-variable-role-view.tsx';
import {AlgebraVariableRoleUseViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'algebra-variable-role-use';

export function AlgebraVariableRoleUseCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind']);
    if (!isAlgebraVariableUseProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected a mathematically verified variable-role model.');
    return (
        <ExerciseCard title="Write the relation using a letter">
            <section className="rounded-lg border border-sky-200 bg-sky-50 p-4">
                <VariableRoleSituation data={data} />
            </section>
            {isSolutionView ? <WorkedAnswer><VariableRoleAnswer data={data} /></WorkedAnswer>
                : <p className="font-semibold">Write a symbolic relation for this situation. Define the letter or letters you use and state the allowed input values.</p>}
        </ExerciseCard>
    );
}

export const AlgebraVariableRoleUse = withConfig(AlgebraVariableRoleUseViewSchema, AlgebraVariableRoleUseCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<AlgebraVariableRoleUse payload={payload} />);
    };
}
