import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isBivariateCategoricalDataProblem} from '../../../../types/problem-guards/grade-08-functions-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ExerciseCard, WorkedAnswer} from '../../grade-08-quantitative-display.tsx';
import {TwoWayTable} from '../bivariate-categorical-display.tsx';
import {probabilityText} from '../event-likelihood-view.tsx';
import {ConditionalAssociationInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'conditional-association-interpretation';

export function ConditionalAssociationInterpretationCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {data} = payload.problem;
    if (!isBivariateCategoricalDataProblem(data)) throw new ViewValidationError(VIEW_ID, 'The problem data does not satisfy its mathematical contract.');
    const {orientation, numerators, denominators, proportions, differs} = data.conditional;
    const groups = orientation === 'row' ? data.row : data.column;
    const event = orientation === 'row' ? data.column.levels[0] : data.row.levels[0];
    return <ExerciseCard title="Compare within-group proportions">
        <p>For each group defined by {groups.name.toLowerCase()}, find the proportion recorded as “{event}.” Explain what comparing the two proportions suggests about association in this sample.</p>
        <TwoWayTable data={data} showRelativeFrequencies={false} />
        {payload.isSolutionView && <WorkedAnswer>
            {groups.levels.map((group, index) => {
                const observed = `${numerators[index]}/${denominators[index]}`;
                const reduced = probabilityText(proportions[index]!);
                return <p key={group}>“{group}.” {observed}{observed === reduced ? null : ` = ${reduced}`} of this group are recorded as “{event}.”</p>;
            })}
            <p>{differs ? 'The proportions differ, so these observed data suggest an association between the two recorded variables.'
                : 'The proportions agree, so this comparison gives no evidence of an association between the two recorded variables.'}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const ConditionalAssociationInterpretation = withConfig(ConditionalAssociationInterpretationViewSchema, ConditionalAssociationInterpretationCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ConditionalAssociationInterpretation payload={payload} />);
    };
}
