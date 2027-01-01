import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {ClassifyVectorDependenceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'classify-vector-dependence';
type Payload = ViewRenderPayload<typeof id>;

export function ClassifyVectorDependenceCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    validateProblemData(id, data, ['first', 'second', 'witness']);
    const {first, second, factor, witness} = data;
    return <ExerciseCard title="Decide whether two vectors are linearly dependent">
        <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono">u = ({first.join(', ')}) v = ({second.join(', ')})</p>
        <p>Decide whether the vectors are linearly dependent. Check for a common scalar factor using the components and explain any zero components.</p>
        <p>A pair containing the zero vector is linearly dependent.</p>
        {payload.isSolutionView && <WorkedAnswer>
            {witness === 'zero' ? <p>u is the zero vector. The relation 1u + 0v = 0 uses coefficients that are not both zero. The pair is <strong>linearly dependent</strong>.</p>
                : <>
                    <p>For v = ku, the first components require k = {second[0]}/{first[0]} = {factor}.</p>
                    <p className="font-mono">ku = ({first.map(value => factor! * value || 0).join(', ')})</p>
                    {witness === 'proportional' ? <p>Every component agrees with v{first.includes(0) ? ', including the zero component' : ''}. The pair is <strong>linearly dependent</strong>.</p>
                        : <p>The second component would be {factor! * first[1] || 0}, but v has {second[1]} there. The component conditions conflict, so the pair is <strong>linearly independent</strong>.</p>}
                </>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(ClassifyVectorDependenceViewSchema, ClassifyVectorDependenceCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
