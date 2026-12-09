import {graphStudy, type FunctionGraphMembershipStudy, type SetCorrespondenceStudy} from '../function-correspondence-studies.ts';
import type {FunctionPoint} from '../functions-and-bivariate-statistics.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const isElement = (v:unknown): v is string | number => typeof v === 'string' ? v.trim().length > 0 : isSafeInteger(v);
const isSet = (v:unknown): v is (string | number)[] => isDenseArray(v) && v.length > 0 && v.every(isElement) && new Set(v).size === v.length;
const samePoint = (v:unknown, p:FunctionPoint) => isRecord(v) && v.x===p.x && v.y===p.y;

export function isSetCorrespondenceStudy(value:unknown): value is SetCorrespondenceStudy {
    if (!isRecord(value)) return false;
    const {domain,codomain,rules,unused,replacement}=value;
    if (!isSet(domain) || !isSet(codomain) || !isSet(unused) || !unused.every(y=>codomain.includes(y))
        || !isDenseArray(rules) || rules.length!==3 || !isRecord(replacement)) return false;
    return rules.every((rule,i)=>{
        if (!isRecord(rule) || !isDenseArray(rule.pairs)) return false;
        const assignments=new Map(domain.map(x=>[x,new Set<string|number>()]));
        for (const pair of rule.pairs) {
            if (!isRecord(pair) || !isElement(pair.input) || !isElement(pair.output)
                || !domain.includes(pair.input) || !codomain.includes(pair.output)) return false;
            assignments.get(pair.input)!.add(pair.output);
        }
        const missing=domain.filter(x=>assignments.get(x)!.size===0), conflicting=domain.filter(x=>assignments.get(x)!.size>1);
        if (missing.length!==Number(i===1) || conflicting.length!==Number(i===2)
            || rule.missing!==(missing[0]??null) || rule.conflicting!==(conflicting[0]??null)) return false;
        if(i!==0) return true;
        const attained=new Set([...assignments.values()].flatMap(images=>[...images]));
        return attained.size < domain.length && codomain.every(y=>unused.includes(y) === !attained.has(y)) && isElement(replacement.input)
            && isElement(replacement.oldOutput) && assignments.get(replacement.input)?.has(replacement.oldOutput)===true
            && isElement(replacement.outside) && !codomain.includes(replacement.outside);
    });
}
export function isFunctionGraphMembershipStudy(value:unknown, finiteTable:readonly FunctionPoint[]): value is FunctionGraphMembershipStudy {
    if (!isRecord(value) || !isRecord(value.domain)) return false;
    const {domain,slope,intercept,graph,candidates}=value;
    if ((domain.kind!=='finite' && domain.kind!=='closed-interval') || !isSafeInteger(domain.first) || !isSafeInteger(slope)
        || !isSafeInteger(intercept) || !isDenseArray(domain.integers) || !isDenseArray(graph) || !isDenseArray(candidates)) return false;
    const expected=graphStudy(domain.kind,domain.first,slope,intercept), inputs=expected.domain.integers;
    return domain.last===expected.domain.last && domain.integers.length===inputs.length && domain.integers.every((x,i)=>x===inputs[i])
        && graph.length===expected.graph.length && graph.every((p,i)=>samePoint(p,expected.graph[i]!))
        && candidates.length===expected.candidates.length && candidates.every((item,i)=>{const e=expected.candidates[i]!;
            return isRecord(item) && samePoint(item.point,e.point) && item.reason===e.reason && item.formulaValue===e.formulaValue;})
        && finiteTable.length===inputs.length && finiteTable.every((p,i)=>p.x===inputs[i] && p.y===slope*p.x+intercept);
}
