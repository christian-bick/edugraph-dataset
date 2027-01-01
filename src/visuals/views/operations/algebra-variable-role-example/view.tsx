import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isAlgebraVariableUseProblem} from '../../../../types/problem-guards/algebra-variable-use.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {VariableRoleAnswer, VariableRoleSituation} from '../algebra-variable-role-view.tsx';
import {AlgebraVariableRoleExampleViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'algebra-variable-role-example';

export function AlgebraVariableRoleExampleCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind']);
    if (!isAlgebraVariableUseProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected a mathematically verified variable-role model.');

    const prompt = data.kind === 'algebra-variable-variation'
        ? 'Invent an example of a varying quantity. Say what can change and how another quantity changes with it.'
        : data.role.kind === 'particular-unknown'
            ? 'Invent an example of a fixed unknown. Say which condition determines its value.'
            : 'Invent an example of a general number in an identity. State the allowed values and explain why the identity holds for any of them.';
    return (
        <ExerciseCard title="Give an example of a variable role">
            <p className="font-semibold">{prompt} Explain exactly what each letter represents.</p>
            {isSolutionView && <WorkedAnswer>
                <h2 className="font-semibold">One example</h2>
                <VariableRoleSituation data={data} />
                <VariableRoleAnswer data={data} />
            </WorkedAnswer>}
        </ExerciseCard>
    );
}

export const AlgebraVariableRoleExample = withConfig(AlgebraVariableRoleExampleViewSchema, AlgebraVariableRoleExampleCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<AlgebraVariableRoleExample payload={payload} />);
    };
}
