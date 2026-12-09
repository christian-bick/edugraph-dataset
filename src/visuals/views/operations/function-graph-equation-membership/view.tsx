import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isFunctionCorrespondencesProblem} from '../../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {CoordinatePlot,equationText,ExerciseCard,NumberPairsTable,WorkedAnswer} from '../../quantitative-display.tsx';
import {FunctionGraphEquationMembershipViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id='function-graph-equation-membership';
type Payload=ViewRenderPayload<typeof id>;
const pair=({x,y}:{x:number;y:number})=>'('+x+', '+y+')';
export function GraphEquationMembership({payload}:{payload:Payload}) {
    const data=payload.problem.data;
    validateProblemData(id,data,['kind','valid','alternatives','membership']);
    if(!isFunctionCorrespondencesProblem(data)) throw new ViewValidationError(id,'Expected a defined function and checked membership witnesses.');
    const study=data.equationGraph, finite=study?.domain.kind!=='closed-interval';
    const points=study?.graph ?? data.valid.pairs;
    const candidates=study?.candidates ?? [
        {point:data.membership.present,reason:'member',formulaValue:data.membership.present.y},
        {point:data.membership.absent,reason:'wrong-output',formulaValue:data.valid.pairs.find(p=>p.x===data.membership.absent.x)!.y}
    ];
    const ordered=candidates.map((_,i)=>candidates[(i+(payload.seed>>>0))%candidates.length]!);
    return <ExerciseCard title="Which pairs satisfy y = f(x)?">
        {study ? <p>The rule is <b>f(x) = {equationText(study.slope,study.intercept).slice(4)}</b>. {finite
            ? <>Its domain consists of the inputs {'{'}{study.domain.integers.join(', ')}{'}'}.</>
            : <>It is defined for every real x with {study.domain.first} ≤ x ≤ {study.domain.last}.</>}</p>
            : <><p>The table defines f(x) for every member of its domain.</p><NumberPairsTable points={data.valid.pairs}/></>}
        <p>On these axes, explain why the graph consists of exactly the ordered pairs that satisfy y = f(x).
            Use the stated domain and rule to test {ordered.map(c=>pair(c.point)).join(', ')}.</p>
        <CoordinatePlot scalePoints={[...points,...ordered.map(c=>c.point)]} points={points} line={finite ? [] : points}
            xLabel="Input x" yLabel="Output y"/>
        {payload.isSolutionView && <WorkedAnswer>
            <p>For each x in the domain, the graph contains (x, f(x)), so its y-coordinate satisfies y = f(x).
                Conversely, a pair with an admitted input and that exact output is the point the function plots at x.</p>
            {ordered.map(c=><p key={pair(c.point)}>{pair(c.point)}. {c.reason==='outside-domain'
                ? c.point.x+' is outside the domain. The formula alone gives '+c.formulaValue+', but f has no value there, so the pair is off the graph.'
                : c.reason==='member' ? 'The input is admitted and f('+c.point.x+') = '+c.formulaValue+' equals the ordinate. The pair belongs.'
                    : 'The input is admitted, but f('+c.point.x+') = '+c.formulaValue+' differs from '+c.point.y+'. The pair is off the graph.'}</p>)}
        </WorkedAnswer>}
    </ExerciseCard>;
}
const View=withConfig(FunctionGraphEquationMembershipViewSchema,GraphEquationMembership);
let root:ReturnType<typeof createRoot>|undefined;
if(typeof window!=='undefined') window.renderView=(payload:Payload)=>{
    const node=document.getElementById('view');
    if(!node) return;
    root??=createRoot(node);
    root.render(<View payload={payload}/>);
};
