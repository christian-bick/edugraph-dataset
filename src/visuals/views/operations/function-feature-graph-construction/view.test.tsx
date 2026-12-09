import {renderToStaticMarkup as render} from 'react-dom/server';
import {expect,it} from 'vitest';
import generator from '../../../../generators/algebra/symbolic-function-feature-graphs/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import type {FunctionFeatureFamily} from '../../../../types/function-feature-graph-problems.ts';
import {FeatureGraphConstruction} from './view.tsx';

const evidence:Record<FunctionFeatureFamily,string>={linear:'neither a maximum',quadratic:'y-intercept',root:'root',piecewise:'branch includes',
    step:'function jumps',absolute:'They meet',rational:'three separate branches','factored-rational':'The hole is',exponential:'approaches',logarithmic:'from the right'};
it.each(Object.keys(evidence) as FunctionFeatureFamily[])('shows a blank task and a complete graph in hand and technology modes for %s',family=>{
    const {data}=generator.generate({family});
    for(const technology of [false,true]) {
        const payload={seed:0,isSolutionView:false,targetLabels:[],problem:{type:'arithmetic' as const,data,labels:[]},viewId:'function-feature-graph-construction' as const};
        const q=render(<FeatureGraphConstruction payload={payload} config={{technology}}/>);
        const a=render(<FeatureGraphConstruction payload={{...payload,isSolutionView:true}} config={{technology}}/>);
        expect(q).not.toContain('polyline');
        expect(q.includes('digital graphing tool')).toBe(technology);
        expect(q.includes('by hand')).toBe(!technology);
        expect(a.match(/<polyline/g)?.length).toBe(data.curves.length);
        expect(a.toLowerCase()).toContain(evidence[family].toLowerCase());
        expect(a).toContain('Worked answer');
    }
});

it('keeps intercept labels outside the plot and states the missing quadratic extremum',()=>{
    setSeed(711696161);
    const {data}=generator.generate({family:'quadratic'});
    const a=render(<FeatureGraphConstruction config={{technology:false}} payload={{
        seed:711696161,isSolutionView:true,targetLabels:[],problem:{type:'arithmetic',data,labels:[]},
        viewId:'function-feature-graph-construction'
    }}/>);
    const plot=a.match(/<svg\b[\s\S]*?<\/svg>/)?.[0];
    expect(plot).toBeDefined();
    expect(plot).not.toContain('x-intercept');
    expect(plot).not.toContain('y-intercept');
    expect(a).toContain('x-intercept and y-intercept (0, 0)');
    expect(a).toContain('There is no maximum on ℝ.');
});
