import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as active} from '../../../spec/ccss/highschool-f-if.ts';
import {isFunctionCorrespondencesProblem} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import generator from './generator.ts';

it('resolves set classification and graph membership on their original mathematical labels',()=>{
    const targets=[...implementationTodos,...active].filter(t=>/F-IF.A.1-(classify-set-correspondence|graph-as-equation)/.test(t.id));
    expect(targets).toHaveLength(2);
    for (const t of targets) {
        const data=generateWithLabels(generator,t.labels)!.data;
        expect(isFunctionCorrespondencesProblem(data)).toBe(true);
        expect(Boolean(data.setStudy)).toBe(t.id.includes('classify'));
        expect(Boolean(data.equationGraph)).toBe(t.id.includes('equation'));
    }
});
it('certifies each set-theoretic witness for numeric and nonnumeric assignments',()=>{
    const presentations=new Set<string>();
    for(let i=0;i<80;i++) {
        setSeed(i);
        const {data}=generator.generate({correspondence:'set-classification'}), s=data.setStudy!;
        expect(isFunctionCorrespondencesProblem(data)).toBe(true);
        presentations.add(typeof s.domain[0]==='number'?'numeric':String(s.domain[0]));
        const [valid,missing,conflict]=s.rules;
        expect(valid.pairs.map(p=>p.input)).toEqual(s.domain);
        expect(valid.pairs.every(p=>s.codomain.includes(p.output))).toBe(true);
        expect(new Set(valid.pairs.map(p=>p.output)).size).toBeLessThan(s.domain.length);
        expect(s.unused.every(y=>s.codomain.includes(y) && !valid.pairs.some(p=>p.output===y))).toBe(true);
        expect(missing.pairs.some(p=>p.input===missing.missing)).toBe(false);
        expect(new Set(conflict.pairs.filter(p=>p.input===conflict.conflicting).map(p=>p.output)).size).toBe(2);
        expect(valid.pairs).toContainEqual({input:s.replacement.input,output:s.replacement.oldOutput});
        expect(s.codomain).not.toContain(s.replacement.outside);
        expect(isFunctionCorrespondencesProblem({...data,setStudy:{...s,replacement:{...s.replacement,outside:s.codomain[0]}}})).toBe(false);
    }
    expect(presentations.size).toBe(3);
});
it('distinguishes a wrong ordinate from a formula match outside the function domain',()=>{
    const domains=new Set<string>();
    for(let i=0;i<80;i++) {
        setSeed(i);
        const {data}=generator.generate({correspondence:'graph-equation'}), s=data.equationGraph!;
        expect(isFunctionCorrespondencesProblem(data)).toBe(true);
        domains.add(s.domain.kind);
        const f=(x:number)=>s.slope*x+s.intercept;
        expect(data.valid.pairs.every(p=>f(p.x)===p.y)).toBe(true);
        for(const c of s.candidates) {
            const admitted=s.domain.kind==='finite'?s.domain.integers.includes(c.point.x):s.domain.first<=c.point.x && c.point.x<=s.domain.last;
            expect(admitted).toBe(c.reason!=='outside-domain');
            expect(c.point.y===f(c.point.x)).toBe(c.reason!=='wrong-output');
        }
        expect(s.graph).toHaveLength(s.domain.kind==='finite'?4:2);
        expect(isFunctionCorrespondencesProblem({...data,equationGraph:{...s,slope:s.slope+1}})).toBe(false);
    }
    expect(domains).toEqual(new Set(['finite','closed-interval']));
});
