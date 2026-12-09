import {buildFeatureGraph,type FunctionFeatureRule,type SymbolicFunctionFeatureGraphProblem} from '../function-feature-graph-problems.ts';
import {isDenseArray,isRecord,isSafeInteger} from './values.ts';

const small=(v:unknown):v is number=>isSafeInteger(v) && Math.abs(v)<=6;
const sign=(v:unknown)=>v===1 || v===-1;
function validRule(r:unknown):r is FunctionFeatureRule {
    if(!isRecord(r)) return false;
    switch(r.family) {
        case 'linear': return small(r.slope) && r.slope!==0 && small(r.zero);
        case 'quadratic': case 'absolute': return small(r.h) && small(r.k) && sign(r.sign);
        case 'root': return (r.index===2||r.index===3) && small(r.h) && small(r.k);
        case 'step': case 'piecewise': return small(r.h) && small(r.leftSlope) && small(r.rightSlope) && small(r.leftHeight) && small(r.rightHeight)
            && (r.family==='step' ? r.leftSlope===0 && r.rightSlope===0 && r.leftHeight!==r.rightHeight : r.leftSlope!==r.rightSlope);
        case 'rational': return small(r.leading) && small(r.constant) && r.leading*r.constant>0;
        case 'factored-rational': return small(r.leading) && r.leading!==0 && small(r.pole) && small(r.zero) && small(r.hole)
            && new Set([r.zero,r.pole,r.hole]).size===3;
        case 'exponential': case 'logarithmic': return small(r.h) && small(r.k) && (r.base===2||r.base===0.5);
        default: return false;
    }
}
function sameEvidence(actual:unknown,expected:unknown):boolean {
    if(Array.isArray(expected)) return isDenseArray(actual) && actual.length===expected.length && expected.every((e,i)=>sameEvidence(actual[i],e));
    if(isRecord(expected)) return isRecord(actual) && Object.keys(expected).length===Object.keys(actual).length
        && Object.entries(expected).every(([key,v])=>sameEvidence(actual[key],v));
    return actual===expected;
}
export function isFunctionFeatureGraph(p:unknown):p is SymbolicFunctionFeatureGraphProblem {
    return isRecord(p) && validRule(p.rule) && sameEvidence(p,buildFeatureGraph(p.rule));
}
