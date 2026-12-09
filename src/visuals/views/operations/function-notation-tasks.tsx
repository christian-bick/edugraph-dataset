import type {FunctionCorrespondencesProblem} from '../../../types/problems.ts';
import {ExerciseCard, NumberPairsTable, WorkedAnswer} from '../quantitative-display.tsx';

type TaskProps = {data: FunctionCorrespondencesProblem; answer: boolean};

export function FunctionNotationReadingTask({data, answer}: TaskProps) {
    const {x, y} = data.membership.present;
    return <ExerciseCard title="Read the function statement">
        <p>The table gives the rule <i>f</i> for every allowed input.</p>
        <NumberPairsTable points={data.valid.pairs} />
        <p>In <i>f</i>({x}) = {y}, what do <i>f</i>, {x} and <i>f</i>({x}) represent?</p>
        {answer && <WorkedAnswer><i>f</i> names the function, {x} is the input, and <i>f</i>({x}) is the
            output of <i>f</i> at that input. The table shows that this output is {y}.</WorkedAnswer>}
    </ExerciseCard>;
}

export function FunctionNotationWritingTask({data, answer}: TaskProps) {
    const {x, y} = data.membership.present;
    return <ExerciseCard title="Write the statement using function notation">
        <p>The function <i>h</i> assigns the output {y} to the input {x}.</p>
        <p>Record this input–output statement as an equality involving <i>h</i>.</p>
        {answer && <WorkedAnswer><i>h</i>({x}) = {y}. The input {x} goes in parentheses, and the output
            {y === x ? ` is also ${y}.` : ` is ${y}.`}</WorkedAnswer>}
    </ExerciseCard>;
}

export function FunctionDomainRangeTask({data, answer}: TaskProps) {
    const domain = data.valid.inputs;
    const range = [...new Set(data.valid.pairs.map(pair => pair.y))].sort((a, b) => a - b);
    return <ExerciseCard title="Identify the domain and range">
        <p>The table gives all input–output pairs of the function.</p>
        <NumberPairsTable points={data.valid.pairs} />
        <p>Write the entire domain and the entire range as sets.</p>
        {answer && <WorkedAnswer>
            <p>Domain = {'{'}{domain.join(', ')}{'}'}. These are the admitted inputs.</p>
            <p>Range = {'{'}{range.join(', ')}{'}'}. Write each attained output once.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
