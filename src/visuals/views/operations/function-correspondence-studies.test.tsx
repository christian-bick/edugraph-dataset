import {renderToStaticMarkup as render} from 'react-dom/server';
import {it,expect} from 'vitest';
import generator from '../../../generators/algebra/function-correspondences/generator.ts';
import type {FunctionCorrespondencesGeneratorConfig} from '../../../generators/algebra/function-correspondences/spec.ts';
import {setSeed} from '../../../lib/random.ts';
import {FunctionRuleClassificationCore} from './function-rule-classification/view.tsx';
import {GraphEquationMembership} from './function-graph-equation-membership/view.tsx';
import {FunctionGraphCorrespondenceCore} from './function-graph-correspondence/view.tsx';
import {FunctionDomainRangeTask,FunctionNotationReadingTask,FunctionNotationWritingTask} from './function-notation-tasks.tsx';

const profiles:FunctionCorrespondencesGeneratorConfig['correspondence'][]=['classify','coordinates','domain-range','set-classification','graph-equation'];
it.each(profiles)('renders every producing profile in both modes of every accepting view (%s)',correspondence=>{
    setSeed(12);
    const {data}=generator.generate({correspondence});
    for(const answer of [false,true]) {
        const payload={seed:0,isSolutionView:answer,targetLabels:[],problem:{type:'arithmetic' as const,data,labels:[]}};
        for(const markup of [
            render(<FunctionRuleClassificationCore payload={{...payload,viewId:'function-rule-classification'}}/>),
            render(<GraphEquationMembership payload={{...payload,viewId:'function-graph-equation-membership'}}/>),
            render(<FunctionGraphCorrespondenceCore payload={{...payload,viewId:'function-graph-correspondence'}}/>),
            ...[FunctionDomainRangeTask,FunctionNotationReadingTask,FunctionNotationWritingTask].map(View=>render(<View data={data} answer={answer}/>))
        ]) expect(markup.includes('Worked answer')).toBe(answer);
    }
});
it('keeps three candidate rules visible and poses an independent codomain counterexample',()=>{
    const {data}=generator.generate({correspondence:'set-classification'}), s=data.setStudy!;
    const payload={seed:1,isSolutionView:false,targetLabels:[],problem:{type:'arithmetic' as const,data,labels:[]},viewId:'function-rule-classification' as const};
    const q=render(<FunctionRuleClassificationCore payload={payload}/>), a=render(<FunctionRuleClassificationCore payload={{...payload,isSolutionView:true}}/>);
    expect(q.match(/<table/g)).toHaveLength(3);
    expect(q).toContain('Codomain B');
    expect(q).toContain('by '+s.replacement.outside);
    expect(a).toContain('has no image');
    expect(a).toContain('has two different images');
    expect(a).toContain('unused codomain element');
    expect(a).toContain('outside B');
});
it('plots only the discrete points or the complete continuous interval and explains both directions',()=>{
    const seen=new Set<string>();
    for(let i=0;i<32 && seen.size<2;i++){
        setSeed(i);
        const {data}=generator.generate({correspondence:'graph-equation'}), s=data.equationGraph!;
        seen.add(s.domain.kind);
        const p={seed:i,isSolutionView:true,targetLabels:[],problem:{type:'arithmetic' as const,data,labels:[]},viewId:'function-graph-equation-membership' as const};
        const a=render(<GraphEquationMembership payload={p}/>);
        expect(a.includes('<polyline')).toBe(s.domain.kind==='closed-interval');
        expect(a).toContain('Conversely');
        expect(a).toContain('outside the domain');
        expect(a).toContain('differs from');
    }
    expect(seen.size).toBe(2);
});
