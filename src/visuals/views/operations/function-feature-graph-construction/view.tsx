import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {SymbolicFunctionFeatureGraphProblem} from '../../../../types/function-feature-graph-problems.ts';
import {isFunctionFeatureGraph} from '../../../../types/problem-guards/function-feature-graph.ts';
import {validateProblemData,ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ExerciseCard,WorkedAnswer} from '../../quantitative-display.tsx';
import {FeatureInstructions,FeatureSolution,FunctionRuleFormula} from '../function-feature-graph-formulas.tsx';
import {SquareCoordinateGrid} from '../square-coordinate-grid.tsx';
import {FunctionFeatureGraphConstructionViewSchema,type FunctionFeatureGraphConstructionViewConfig as Config} from './spec.ts';
import '../../../../tailwind.css';

const id='function-feature-graph-construction';
type Payload=ViewRenderPayload<typeof id>;
function markedFeatures(data:SymbolicFunctionFeatureGraphProblem) {
    const marked=new Map<string,{x:number;y:number;included:boolean;names:string[]}>();
    const mark=(x:number,y:number,name:string,included=true)=>{
        const key=x+','+y, entry=marked.get(key);
        if(entry) entry.names.push(name);
        else marked.set(key,{x,y,included,names:[name]});
    };
    for (const z of data.zeros??[]) mark(z,0,'x-intercept');
    if(typeof data.valueAtZero==='number') mark(0,data.valueAtZero,'y-intercept');
    if(data.extremum) mark(data.extremum.point.x,data.extremum.point.y,data.extremum.kind);
    for(const m of data.marks) mark(m.point.x,m.point.y,m.role==='endpoint' ? m.included?'included endpoint':'excluded endpoint':m.role==='reference'?'central point':m.role,m.included);
    return [...marked.values()];
}
function FeatureGrid({data,answer}:{data:SymbolicFunctionFeatureGraphProblem;answer:boolean}) {
    const marked=answer ? markedFeatures(data) : [];
    return <figure><SquareCoordinateGrid extent={data.window} xLabel="x" yLabel="f(x)">{({x,y})=>answer && <g>
        <defs><clipPath id="function-feature-window"><rect x={x(-data.window)} y={y(data.window)} width={x(data.window)-x(-data.window)} height={y(-data.window)-y(data.window)}/></clipPath></defs>
        <g clipPath="url(#function-feature-window)">
            {data.asymptotes.map((a,i)=><line key={i} x1={x(a.axis==='x'?a.value:-data.window)} x2={x(a.axis==='x'?a.value:data.window)}
                y1={y(a.axis==='y'?a.value:-data.window)} y2={y(a.axis==='y'?a.value:data.window)} stroke="#b45309" strokeWidth="2" strokeDasharray="7 4"/>)}
            {data.curves.map((curve,i)=><polyline key={i} points={curve.map(p=>x(p.x)+','+y(p.y)).join(' ')}
                fill="none" stroke="#1e40af" strokeWidth="2.8" strokeLinejoin="round"/>)}
        </g>
        {marked.map(p=><circle key={p.x+','+p.y} cx={x(p.x)} cy={y(p.y)} r={p.included?4:5}
            fill={p.included?'#047857':'white'} stroke="#047857" strokeWidth="2"/>)}
    </g>}</SquareCoordinateGrid>
        {marked.length>0 && <figcaption className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-emerald-800">
            {marked.map(p=><span key={p.x+','+p.y}>{p.names.join(' and ')} ({p.x}, {p.y})</span>)}
        </figcaption>}
    </figure>;
}
export function FeatureGraphConstruction({payload,config}:{payload:Payload;config:Config}) {
    const data=payload.problem.data;
    validateProblemData(id,data,['rule','window','curves']);
    if(!isFunctionFeatureGraph(data)) throw new ViewValidationError(id,'Expected a symbolic rule with matching graph branches, features and limits.');
    return <ExerciseCard title="Construct the graph of the function">
        <p className="font-serif text-2xl">f(x) = <FunctionRuleFormula r={data.rule}/></p>
        <p>{config.technology ? 'Use a digital graphing tool. Enter the rule and any branch conditions, then use its graph to mark the requested features on these axes.'
            : 'Sketch the function by hand on these axes.'} <FeatureInstructions r={data.rule}/></p>
        <FeatureGrid data={data} answer={payload.isSolutionView}/>
        {payload.isSolutionView && <WorkedAnswer><FeatureSolution data={data}/></WorkedAnswer>}
    </ExerciseCard>;
}
const View=withConfig(FunctionFeatureGraphConstructionViewSchema,FeatureGraphConstruction);
let root:ReturnType<typeof createRoot>|undefined;
if(typeof window!=='undefined') window.renderView=(payload:Payload)=>{
    const node=document.getElementById('view');
    if(!node) return;
    root??=createRoot(node);
    root.render(<View payload={payload}/>);
};
