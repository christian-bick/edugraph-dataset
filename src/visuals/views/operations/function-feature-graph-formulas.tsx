import type {FunctionFeatureRule, SymbolicFunctionFeatureGraphProblem} from '../../../types/function-feature-graph-problems.ts';

const signed=(n:number)=>n<0?'−'+Math.abs(n):String(n);
const offset=(n:number)=>n===0?'':n<0?' − '+Math.abs(n):' + '+n;
const coefficient=(n:number)=>n===1?'':n===-1?'−':signed(n);
const shifted=(h:number)=>'x'+offset(-h);
const grouped=(h:number)=>h===0?'x':'('+shifted(h)+')';
const branch=(slope:number,h:number,k:number)=>slope===0?signed(k):coefficient(slope)+grouped(h)+offset(k);
export function FunctionRuleFormula({r}:{r:FunctionFeatureRule}) {
    switch(r.family) {
        case 'linear': return <>{coefficient(r.slope)}{grouped(r.zero)}</>;
        case 'quadratic': return <>{coefficient(r.sign)}{grouped(r.h)}²{offset(r.k)}</>;
        case 'root': return <>{r.index===2?'√':'∛'}({shifted(r.h)}){offset(r.k)}</>;
        case 'absolute': return <>{coefficient(r.sign)}|{shifted(r.h)}|{offset(r.k)}</>;
        case 'step': case 'piecewise': return <span className="inline-flex items-center gap-2 align-middle"><span className="text-4xl">{'{'}</span>
            <span className="grid grid-cols-[auto_auto] gap-x-4 text-left"><span>{branch(r.leftSlope,r.h,r.leftHeight)}</span><span>if x &lt; {signed(r.h)}</span>
                <span>{branch(r.rightSlope,r.h,r.rightHeight)}</span><span>if x ≥ {signed(r.h)}</span></span></span>;
        case 'rational': return <>({coefficient(r.leading)}x²{offset(r.constant)})/(x² − 2)</>;
        case 'factored-rational': return <>{coefficient(r.leading)}[({shifted(r.zero)})({shifted(r.hole)})]/[({shifted(r.pole)})({shifted(r.hole)})]</>;
        case 'exponential': return <>{r.base===2?'2':'(½)'}<sup>{shifted(r.h)}</sup>{offset(r.k)}</>;
        case 'logarithmic': return <>log<sub>{r.base===2?'2':'½'}</sub>({shifted(r.h)}){offset(r.k)}</>;
    }
}
export function FeatureInstructions({r}:{r:FunctionFeatureRule}) {
    switch(r.family) {
        case 'linear': case 'quadratic': return <>Label the x- and y-intercepts. Identify any maximum or minimum and state when a requested feature is absent.</>;
        case 'root': return <>Use the real-root convention. State the domain and mark the endpoint or central point belonging to this root index.</>;
        case 'step': case 'piecewise': return <>Draw every branch. At the dividing input, show which endpoints are included and which are excluded.</>;
        case 'absolute': return <>Show the two branches induced by the sign inside the absolute value and label their corner.</>;
        case 'rational': return <>Keep separate branches across undefined inputs. Indicate the limiting height as x increases and decreases without bound.</>;
        case 'factored-rational': return <>Use the original factors to mark every zero, asymptote, and removable hole. Show both tails.</>;
        case 'exponential': case 'logarithmic': return <>Label both intercepts when they exist. State any missing intercept and show the behavior at both ends of the domain.</>;
    }
}
export function FeatureSolution({data}:{data:SymbolicFunctionFeatureGraphProblem}) {
    const r=data.rule;
    return <>
        {data.zeros!==undefined && <p>{data.zeros.length ? 'The graph meets the x-axis at '+data.zeros.map(z=>'('+z+', 0)').join(', ')+'.' : 'There are no real x-intercepts.'}
            {data.valueAtZero!==undefined && (data.valueAtZero===null?' There is no y-intercept because 0 is outside the domain.':' The y-intercept is (0, '+data.valueAtZero+').')}</p>}
        {data.extremum!==undefined && <p>{data.extremum
            ? 'The '+data.extremum.kind+' is '+data.extremum.point.y+' at x = '+data.extremum.point.x
                +'. There is no '+(data.extremum.kind==='minimum'?'maximum':'minimum')+' on ℝ.'
            :'This nonconstant line has neither a maximum nor a minimum on ℝ.'}</p>}
        {r.family==='root' && <p>{r.index===2?'The square root requires x ≥ '+r.h+'. Its included endpoint is ':'The real cube root admits every real x. Its central point is '}
            ({r.h}, {r.k}). {r.index===2?'The curve continues to the right.':'The curve continues on both sides.'}</p>}
        {(r.family==='piecewise'||r.family==='step') && <p>At x = {r.h}, the right branch includes ({r.h}, {r.rightHeight}).
            {' '}{r.leftHeight===r.rightHeight?'The left branch approaches this same point, so the two branches join.':
                'The left branch approaches ('+r.h+', '+r.leftHeight+'), which is open. The function jumps between those heights.'}</p>}
        {r.family==='absolute' && <p>The sign of {shifted(r.h)} changes at x = {r.h}. The left branch is {branch(-r.sign,r.h,r.k)} and the right branch is {branch(r.sign,r.h,r.k)}.
            {' '}They meet at ({r.h}, {r.k}).</p>}
        {r.family==='rational' && <p>The denominator vanishes at x = −√2 and x = √2. The graph has three separate branches.
            The ratio of leading coefficients is {r.leading}.</p>}
        {r.family==='factored-rational' && <p>Canceling the common factor preserves the restriction x ≠ {r.hole}. The hole is at ({r.hole}, {data.marks[0]!.point.y}).
            The remaining denominator excludes x = {r.pole} and the remaining numerator vanishes at x = {r.zero}.</p>}
        {data.asymptotes.length>0 && <p>{data.asymptotes.map(a=>(a.axis==='x'?'Vertical':'Horizontal')+' asymptote '+a.axis+' = '+a.value).join('. ')}.</p>}
        {data.limits.length>0 && <p>{data.limits.map(l=>'As x approaches '+l.at+(l.side==='right'?' from the right':'')+', f(x) approaches '+l.value).join('. ')}.</p>}
    </>;
}
