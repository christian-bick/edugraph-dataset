import {expect,it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {buildFeatureGraph,evaluateFeatureRule,type FunctionFeatureFamily} from '../../../types/function-feature-graph-problems.ts';
import {isFunctionFeatureGraph} from '../../../types/problem-guards/function-feature-graph.ts';
import generator from './generator.ts';

const families:FunctionFeatureFamily[]=['linear','quadratic','root','piecewise','step','absolute','rational','factored-rational','exponential','logarithmic'];
it.each(families)('supplies a checked graph with the correct branch exclusions and landmarks for %s',family=>{
    for(let i=0;i<32;i++) {
        setSeed(i);
        const {data:g}=generator.generate({family}), r=g.rule;
        expect(isFunctionFeatureGraph(g)).toBe(true);
        expect(r.family).toBe(family);
        for(const z of g.zeros??[]) expect(evaluateFeatureRule(r,z)).toBeCloseTo(0,10);
        if(g.valueAtZero!==undefined) expect(evaluateFeatureRule(r,0)).toEqual(g.valueAtZero);
        for(const mark of g.marks) {
            const value=evaluateFeatureRule(r,mark.point.x);
            if(mark.included) expect(value).toBeCloseTo(mark.point.y,10);
            else expect(value).not.toEqual(mark.point.y);
        }
        for(const curve of g.curves) {
            expect(curve.length).toBeGreaterThan(2);
            expect(curve.every((p,j)=>j===0||p.x>curve[j-1]!.x)).toBe(true);
            for(const p of curve.slice(1,-1)) expect(p.y).toBe(evaluateFeatureRule(r,p.x));
            const first=curve[0]!.x,last=curve[curve.length-1]!.x;
            if(r.family==='rational') for(const pole of [-Math.SQRT2,Math.SQRT2]) expect(first<pole&&pole<last).toBe(false);
            if(r.family==='factored-rational') for(const gap of [r.pole,r.hole]) expect(first<gap&&gap<last).toBe(false);
            if(r.family==='logarithmic') expect(first).toBeGreaterThan(r.h);
        }
    }
});
it('includes growth and decay, included/excluded vertical-axis inputs, both radicals, repeated/absent zeros, and jumps or joins',()=>{
    const roots=new Set(), quadratic=new Set(), logs=new Set(), exps=new Set(), pieces=new Set();
    for(let seed=0;seed<100;seed++) {
        for(const family of ['root','quadratic','logarithmic','exponential','piecewise'] as const) {
            setSeed(seed);
            const {data:g}=generator.generate({family}),r=g.rule;
            if(r.family==='root') {roots.add(r.index);expect(evaluateFeatureRule(r,r.h-1)).toBe(r.index===2?null:r.k-1);}
            if(r.family==='quadratic') quadratic.add(g.zeros!.length);
            if(r.family==='exponential') exps.add([r.base,g.zeros!.length].join(','));
            if(r.family==='logarithmic') logs.add([r.base,g.valueAtZero===null].join(','));
            if(r.family==='piecewise') pieces.add(r.leftHeight===r.rightHeight);
        }
    }
    expect(roots.size).toBe(2); expect(quadratic.size).toBe(3); expect(logs.size).toBe(4); expect(exps.size).toBe(4); expect(pieces.size).toBe(2);
});
it('preserves the hole after cancellation and rejects incomplete or inconsistent evidence',()=>{
    const rule={family:'factored-rational',leading:1,zero:-2,pole:0,hole:2} as const;
    const g=buildFeatureGraph(rule);
    expect(g.zeros).toEqual([-2]);
    expect(g.marks[0]).toEqual({point:{x:2,y:2},included:false,role:'hole'});
    expect(evaluateFeatureRule(rule,2)).toBeNull();
    expect(isFunctionFeatureGraph({...g,zeros:[-2,2]})).toBe(false);
    expect(()=>generator.generate({} as never)).toThrow();
    expect(()=>generator.generate({family:''} as never)).toThrow('A function family is required');
    expect(()=>generator.generate({family:'unsupported'} as never)).toThrow();
});
