import type {SetCorrespondenceStudy} from '../../../types/function-correspondence-studies.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

export function FunctionSetClassification({study, seed, answer}: {study:SetCorrespondenceStudy; seed:number; answer:boolean}) {
    const rules=study.rules.map((_,i)=>study.rules[(i+(seed>>>0))%study.rules.length]!);
    const good=rules.indexOf(study.rules[0])+1, {replacement} = study;
    return <ExerciseCard title="Which rule defines a function from A to B?">
        <p>Domain A = {'{'}{study.domain.join(', ')}{'}'}. Codomain B = {'{'}{study.codomain.join(', ')}{'}'}.</p>
        <p>Decide which rule assigns exactly one element of B to every element of A. Explain any missing or conflicting assignments.</p>
        <div className="grid grid-cols-3 gap-3">{rules.map((rule,i)=><section key={i}>
            <h2 className="font-semibold">Rule {i+1}</h2><table><thead><tr><th>Input</th><th className="pl-4">Image</th></tr></thead>
                <tbody>{rule.pairs.map((p,j)=><tr key={j}><td>{p.input}</td><td className="pl-4">{p.output}</td></tr>)}</tbody></table>
        </section>)}</div>
        <p>For a separate check, suppose the valid rule replaces the image of {replacement.input} by {replacement.outside}.
            Would the changed assignment still define a function from A to B?</p>
        {answer && <WorkedAnswer>{rules.map((rule,i)=><p key={i}>Rule {i+1}. {rule.missing !== null ? 'Input '+rule.missing+' has no image.'
            : rule.conflicting !== null ? 'Input '+rule.conflicting+' has two different images.'
                : 'Every domain element has one image in B. Different inputs may share an image. An unused codomain element, '+study.unused[0]+', is allowed.'}</p>)}
            <p>Changing Rule {good} sends {replacement.input} to {replacement.outside}, outside B. The changed assignment fails even though each input still receives exactly one value.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
