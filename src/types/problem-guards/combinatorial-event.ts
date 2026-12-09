import type {CombinatorialEventSelectionsProblem, CountingMethod, SelectionCount, SelectionEvent} from '../combinatorial-event-problems.ts';
import {affineScalar} from './algebra-affine.ts';
import {sameStatementEvidence} from './algebra-statement.ts';
import {isDenseArray, isRecord, isSafeInteger, isTrimmedNonemptyString} from './values.ts';

const falling = (start:number,k:number) => Array.from({length:k},(_,i) => start-i);
const product = (values:readonly number[]) => values.reduce((n,k) => n*BigInt(k),1n);
function counting(method:CountingMethod,n:number,k:number,multiplier=1): SelectionCount {
    const numeratorFactors = falling(n,k), denominatorFactors = method === 'combination' ? falling(k,k) : [];
    const baseCount = Number(product(numeratorFactors)/product(denominatorFactors));
    return {method,n,k,multiplier,numeratorFactors,denominatorFactors,baseCount,result:multiplier*baseCount};
}
const roster = (v:unknown): v is readonly string[] => isDenseArray(v) && v.length >= 4 && v.length <= 8 && v.every(isTrimmedNonemptyString)
    && new Set(v).size === v.length;
const namedPair = (v:unknown): v is readonly [string,string] => isDenseArray(v) && v.length === 2 && v.every(isTrimmedNonemptyString) && v[0] !== v[1];
function validEvent(v:unknown,k:number,n:number): v is SelectionEvent {
    if (!isRecord(v) || !isSafeInteger(k) || k < 2 || k > n) return false;
    if (v.kind === 'podium') return k < n && isSafeInteger(v.fixedPlace) && v.fixedPlace >= 1 && v.fixedPlace <= k;
    if (v.kind === 'lineup') return k === n && (v.rule === 'ordered-adjacent' || v.rule === 'fixed-ends');
    return v.kind === 'committee' && k < n && (v.rule === 'include-both' || v.rule === 'include-exclude');
}
export function combinatorialEvent(entrants:readonly string[],k:number,designated:readonly [string,string],event:SelectionEvent): CombinatorialEventSelectionsProblem {
    if (!roster(entrants) || !namedPair(designated) || !designated.every(person => entrants.includes(person)) || !validEvent(event,k,entrants.length)) {
        throw new RangeError('Check the distinct entrants, selected size, two designated people and event condition.');
    }
    const n = entrants.length;
    let favorable:SelectionCount, total:SelectionCount;
    if (event.kind === 'podium') {
        total = counting('ordered-subset',n,k);
        favorable = counting('ordered-subset',n-2,k-2,k-1);
    } else if (event.kind === 'lineup') {
        total = counting('permutation',n,n);
        const remaining = event.rule === 'fixed-ends' ? n-2 : n-1;
        favorable = counting('permutation',remaining,remaining);
    } else {
        total = counting('combination',n,k);
        favorable = counting('combination',n-2,event.rule === 'include-both' ? k-2 : k-1);
    }
    return {entrants,k,designated,event,sampling:event.kind === 'committee' ? 'uniform-subsets' : 'uniform-arrangements',
        total,favorable,probability:affineScalar(BigInt(favorable.result),BigInt(total.result))};
}
export function isCombinatorialEvent(v:unknown): v is CombinatorialEventSelectionsProblem {
    if (!isRecord(v) || !roster(v.entrants) || !namedPair(v.designated) || !v.designated.every(person => (v.entrants as readonly string[]).includes(person))
        || !isSafeInteger(v.k) || !validEvent(v.event,v.k,v.entrants.length)) return false;
    return sameStatementEvidence(combinatorialEvent(v.entrants,v.k,v.designated,v.event),v);
}
