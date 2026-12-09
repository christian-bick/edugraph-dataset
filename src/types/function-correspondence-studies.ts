import type {FunctionCorrespondence, FunctionCorrespondencesProblem, FunctionPoint} from './functions-and-bivariate-statistics.ts';

type Element = string | number;
type Assignment = Readonly<{input: Element; output: Element}>;
export type SetRule = Readonly<{pairs: readonly Assignment[]; missing: Element | null; conflicting: Element | null}>;
export interface SetCorrespondenceStudy {
    domain: readonly Element[]; codomain: readonly Element[]; unused: readonly Element[];
    rules: readonly [SetRule, SetRule, SetRule];
    replacement: Readonly<{input: Element; oldOutput: Element; outside: Element}>;
}
export type SetPresentation = 'numbers' | 'shape-colors' | 'people-activities';
export function setStudy(data: FunctionCorrespondencesProblem, presentation: SetPresentation): SetCorrespondenceStudy {
    const inputs=data.valid.inputs;
    const outputs=[...new Set(data.alternatives[1].pairs.map(p=>p.y))].sort((a,b)=>a-b);
    const names = presentation==='shape-colors'
        ? [['triangle','circle','hexagon','square'],['amber','blue','teal','red'],'violet'] as const
        : presentation==='people-activities'
            ? [['Sam','Maya','Luis','Jo'],['chess','drama','art','swim'],'dance'] as const : null;
    const domain=names?.[0] ?? inputs, codomain=names?.[1] ?? outputs;
    const nameInput=(x:number)=>domain[inputs.indexOf(x)]!, nameOutput=(y:number)=>codomain[outputs.indexOf(y)]!;
    const renameRule=(rule:FunctionCorrespondence):SetRule=>({pairs:rule.pairs.map(({x,y})=>({input:nameInput(x),output:nameOutput(y)})),
        missing:rule.missingInput===null ? null : nameInput(rule.missingInput),
        conflicting:rule.conflictingInput===null ? null : nameInput(rule.conflictingInput)});
    const rules=[renameRule(data.valid),renameRule(data.alternatives[0]),renameRule(data.alternatives[1])] as const;
    const first=rules[0].pairs[0]!;
    return {domain,codomain,rules,unused:codomain.filter(y=>!rules[0].pairs.some(p=>p.output===y)),
        replacement:{input:first.input,oldOutput:first.output,outside:names?.[2] ?? Math.max(...outputs)+1}};
}
export interface FunctionGraphMembershipStudy {
    domain: Readonly<{kind:'finite'|'closed-interval'; first:number; last:number; integers:readonly number[]}>;
    slope:number; intercept:number; graph:readonly FunctionPoint[];
    candidates:readonly {point:FunctionPoint; reason:'member'|'wrong-output'|'outside-domain'; formulaValue:number}[];
}
export function graphStudy(kind: FunctionGraphMembershipStudy['domain']['kind'], first:number, slope:number, intercept:number): FunctionGraphMembershipStudy {
    const inputs=[first,first+1,first+2,first+3], last=inputs[3]!, point=(x:number)=>({x,y:slope*x+intercept});
    const midpoint=first+1.5, inside=kind==='finite' ? first+1 : midpoint;
    const member=point(inside), outside=point(kind==='finite' ? midpoint : last+1);
    return {domain:{kind,first,last,integers:inputs},slope,intercept,graph:kind==='finite' ? inputs.map(point) : [point(first),point(last)],
        candidates:[{point:member,reason:'member',formulaValue:member.y},
            {point:{x:inside,y:member.y+1},reason:'wrong-output',formulaValue:member.y},
            {point:outside,reason:'outside-domain',formulaValue:outside.y}]};
}
