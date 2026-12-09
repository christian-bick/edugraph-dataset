import {renderToStaticMarkup} from 'react-dom/server';
import {expect,it} from 'vitest';
import type {CombinatorialEventSelectionsProblem,SelectionEvent} from '../../../types/combinatorial-event-problems.ts';
import {combinatorialEvent,isCombinatorialEvent} from '../../../types/problem-guards/combinatorial-event.ts';
import {CountingBasedEventProbability,SelectionCountProblem} from './combinatorial-event-tasks.tsx';
const roster = ['Ada','Ben','Cam','Devi','Eli'];
const cases: {k:number;event:SelectionEvent;favorable:number;total:number;reason:string}[] = [
    {k:3,event:{kind:'podium',fixedPlace:2},favorable:6,total:60,reason:'remaining 1 place'},
    {k:5,event:{kind:'lineup',rule:'ordered-adjacent'},favorable:24,total:120,reason:'one block'},
    {k:5,event:{kind:'lineup',rule:'fixed-ends'},favorable:6,total:120,reason:'in the middle'},
    {k:3,event:{kind:'committee',rule:'include-both'},favorable:3,total:10,reason:'Reserve seats for both'},
    {k:3,event:{kind:'committee',rule:'include-exclude'},favorable:3,total:10,reason:'from consideration'}
];
it.each(cases)('asks for a count or a probability on the actual event basis', ({k,event,favorable,total,reason}) => {
    const data = combinatorialEvent(roster,k,['Ada','Ben'],event);
    const q = renderToStaticMarkup(<CountingBasedEventProbability data={data} answer={false}/>);
    expect(q).toContain('Does order matter?');
    expect(q).not.toContain('P(event) =');
    const a = renderToStaticMarkup(<CountingBasedEventProbability data={data} answer/>);
    expect(a).toContain('P(event) = '+favorable+'/'+total);
    expect(a).toContain(reason);
    const count = renderToStaticMarkup(<SelectionCountProblem data={data} answer/>);
    expect(count).toContain(favorable+' configurations meet');
    expect(count).not.toContain('P(event) =');
});
it('rejects repeated entrants, impossible conditions and contradictory counts', () => {
    const d = combinatorialEvent(roster,2,['Ada','Ben'],{kind:'committee',rule:'include-both'});
    const invalid = [{},{...d,entrants:['Ada','Ada','Ben','Cam']},{...d,k:5},{...d,designated:['Ada','Ada']},
        {...d,total:{...d.total,result:12}},{...d,sampling:'uniform-arrangements'}];
    for (const v of invalid) {
        expect(isCombinatorialEvent(v)).toBe(false);
        expect(() => renderToStaticMarkup(<SelectionCountProblem data={v as CombinatorialEventSelectionsProblem} answer/>)).toThrow();
    }
});
