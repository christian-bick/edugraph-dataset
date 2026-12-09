import type {FunctionPoint} from './functions-and-bivariate-statistics.ts';

type RootIndex=2|3;
export type FunctionFeatureRule =
    | {family:'linear'; slope:number; zero:number}
    | {family:'quadratic'; sign:1|-1; h:number; k:number}
    | {family:'root'; index:RootIndex; h:number; k:number}
    | {family:'piecewise'|'step'; h:number; leftSlope:number; rightSlope:number; leftHeight:number; rightHeight:number}
    | {family:'absolute'; h:number; k:number; sign:1|-1}
    | {family:'rational'; leading:number; constant:number}
    | {family:'factored-rational'; leading:number; zero:number; pole:number; hole:number}
    | {family:'exponential'|'logarithmic'; base:2|0.5; h:number; k:number};
export type FunctionFeatureFamily=FunctionFeatureRule['family'];
type TaggedPoint={point:FunctionPoint; included:boolean; role:'endpoint'|'hole'|'corner'|'reference'};
export type GraphLimit={at:number|'−∞'|'+∞'; side?:'left'|'right'; value:number|'−∞'|'+∞'};
export interface SymbolicFunctionFeatureGraphProblem {
    rule:FunctionFeatureRule;
    window:number;
    curves:readonly (readonly FunctionPoint[])[];
    marks:readonly TaggedPoint[];
    asymptotes:readonly {axis:'x'|'y'; value:number}[];
    limits:readonly GraphLimit[];
    /** Undefined marks a feature outside the task. Null denotes an explicitly absent feature. */
    zeros?:readonly number[]; valueAtZero?:number|null; extremum?:{kind:'maximum'|'minimum'; point:FunctionPoint}|null;
}

export function evaluateFeatureRule(r:FunctionFeatureRule,x:number):number|null {
    switch(r.family) {
        case 'linear': return r.slope*(x-r.zero);
        case 'quadratic': return r.sign*(x-r.h)**2+r.k;
        case 'absolute': return r.sign*Math.abs(x-r.h)+r.k;
        case 'root': return r.index===2 ? x<r.h ? null : Math.sqrt(x-r.h)+r.k : Math.cbrt(x-r.h)+r.k;
        case 'step': case 'piecewise': return x<r.h ? r.leftSlope*(x-r.h)+r.leftHeight : r.rightSlope*(x-r.h)+r.rightHeight;
        case 'rational': return Math.abs(x)===Math.SQRT2 ? null : (r.leading*x*x+r.constant)/(x*x-2);
        case 'factored-rational': return x===r.pole || x===r.hole ? null : r.leading*(x-r.zero)/(x-r.pole);
        case 'exponential': return r.base**(x-r.h)+r.k;
        case 'logarithmic': return x<=r.h ? null : Math.log2(x-r.h)/Math.log2(r.base)+r.k;
    }
}
const coordinate=(x:number,y:number):FunctionPoint=>({x,y});
const extent=7;
type Interval={low:number; high:number; atLow?:number; atHigh?:number};
const full:Interval={low:-extent,high:extent};
const wholeTails=(value:number):GraphLimit[]=>[{at:'−∞',value},{at:'+∞',value}];
export function buildFeatureGraph(rule:FunctionFeatureRule):SymbolicFunctionFeatureGraphProblem {
    const graph:SymbolicFunctionFeatureGraphProblem={rule,window:extent,curves:[],marks:[],limits:[],asymptotes:[]};
    let intervals:Interval[]=[full];
    const r=rule;
    switch(r.family) {
        case 'linear':
            graph.zeros=[r.zero]; graph.valueAtZero=evaluateFeatureRule(r,0); graph.extremum=null;
            break;
        case 'quadratic': {
            const distance=Math.sqrt(-r.k/r.sign);
            graph.zeros=Number.isNaN(distance) ? [] : distance===0 ? [r.h] : [r.h-distance,r.h+distance];
            graph.valueAtZero=evaluateFeatureRule(r,0); graph.extremum={kind:r.sign===1?'minimum':'maximum',point:coordinate(r.h,r.k)};
            intervals=[{low:-extent,high:r.h},{low:r.h,high:extent}];
            break;
        }
        case 'root':
            graph.marks=[{point:coordinate(r.h,r.k),included:true,role:r.index===2?'endpoint':'reference'}];
            intervals=r.index===2 ? [{low:r.h,high:extent}] : [{low:-extent,high:r.h},{low:r.h,high:extent}];
            break;
        case 'piecewise': case 'step':
            intervals=[{low:-extent,high:r.h,atHigh:r.leftHeight},{low:r.h,high:extent}];
            graph.marks=[{point:coordinate(r.h,r.rightHeight),included:true,role:'endpoint'},
                ...(r.leftHeight===r.rightHeight?[]:[{point:coordinate(r.h,r.leftHeight),included:false,role:'endpoint' as const}])];
            break;
        case 'absolute':
            intervals=[{low:-extent,high:r.h},{low:r.h,high:extent}];
            graph.marks=[{point:coordinate(r.h,r.k),included:true,role:'corner'}];
            break;
        case 'rational': {
            const p=Math.SQRT2;
            intervals=[{low:-extent,high:-p-0.002},{low:-p+0.002,high:p-0.002},{low:p+0.002,high:extent}];
            graph.limits=wholeTails(r.leading);
            break;
        }
        case 'factored-rational': {
            const holeHeight=r.leading*(r.hole-r.zero)/(r.hole-r.pole);
            graph.marks=[{point:coordinate(r.hole,holeHeight),included:false,role:'hole'}];
            const breaks=[-extent,...[r.hole,r.pole].sort((a,b)=>a-b),extent];
            intervals=breaks.slice(1).map((right,i)=>{const left=breaks[i]!; return {
                low:left===r.pole?left+0.002:left, high:right===r.pole?right-0.002:right,
                ...(left===r.hole ? {atLow:holeHeight}:{}), ...(right===r.hole ? {atHigh:holeHeight}:{})
            };});
            graph.zeros=[r.zero]; graph.asymptotes=[{axis:'x',value:r.pole},{axis:'y',value:r.leading}]; graph.limits=wholeTails(r.leading);
            break;
        }
        case 'exponential':
            graph.zeros=r.k<0 ? [r.h+Math.log2(-r.k)/Math.log2(r.base)] : []; graph.valueAtZero=evaluateFeatureRule(r,0);
            graph.limits=[{at:'−∞',value:r.base>1?r.k:'+∞'},{at:'+∞',value:r.base>1?'+∞':r.k}];
            graph.asymptotes=[{axis:'y',value:r.k}]; break;
        case 'logarithmic':
            graph.zeros=[r.h+r.base**(-r.k)]; graph.valueAtZero=evaluateFeatureRule(r,0);
            graph.asymptotes=[{axis:'x',value:r.h}]; intervals=[{low:r.h+0.0001,high:extent}];
            graph.limits=[{at:r.h,side:'right',value:r.base>1?'−∞':'+∞'},{at:'+∞',value:r.base>1?'+∞':'−∞'}]; break;
    }
    graph.curves=intervals.map(({low,high,atLow,atHigh})=>Array.from({length:145},(_,i)=>{
        const x=i===0?low:i===144?high:low+(high-low)*i/144;
        const y=(i===0?atLow:i===144?atHigh:undefined) ?? evaluateFeatureRule(rule,x);
        if (y===null || !Number.isFinite(y)) throw new RangeError('Plot branches must stay in the declared function domain.');
        return coordinate(x,y);
    }));
    return graph;
}
