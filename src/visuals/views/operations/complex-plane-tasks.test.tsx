import {renderToStaticMarkup as render} from 'react-dom/server';
import {expect, it} from 'vitest';
import generator from '../../../generators/algebra/complex-plane-operation-relations/generator.ts';
import {complexPlanePower, complexPlaneSegment, polarPlanePoint} from '../../../types/complex-plane-problems.ts';
import {ComplexOperationCalculation, ComplexOperationConstruction} from './complex-plane-operations.tsx';
import {ComplexFormExplanation, ComplexPointPlot, ComplexSegmentCalculation} from './complex-plane-tasks.tsx';
import {exactComplex} from './complex-plane-display.tsx';

it.each(['rectangular','polar','projections'] as const)('supports both coordinate leaves for %s data, including zero and both axes',profile=>{
    for (const [radius,angle] of [[0,390],[4,180],[2,270],[2,120]]) {
        const data = {profile,polar:polarPlanePoint(radius,angle)};
        const question=render(<ComplexPointPlot data={data} answer={false}/>), answer=render(<ComplexPointPlot data={data} answer/>);
        expect(question).not.toContain('<circle');
        expect(question).toContain('Real axis');
        expect(answer).toContain('<circle');
        expect(answer).toContain('The marked point');
        const given=render(<ComplexFormExplanation data={data} answer={false}/>);
        const proof=render(<ComplexFormExplanation data={data} answer/>);
        expect(given).toContain('<circle');
        expect(given).not.toContain('Worked answer');
        expect(given).not.toContain('marker-end="url(#complex-arrow-1)"');
        if (radius) expect(proof).toContain('marker-end="url(#complex-arrow-1)"');
        expect(proof).toContain('horizontal projection r cos θ');
        expect(proof).toContain('same ordered pair');
        if (!radius) expect(proof).toContain('every supplied angle');
    }
});
it.each(['add','subtract','conjugate','multiply','power'] as const)('handles %s in both construction and computational leaves', operation=>{
    const {data} = generator.generate({operation});
    for(const View of [ComplexOperationCalculation,ComplexOperationConstruction]) {
        const q=render(<View data={data} answer={false}/>), a=render(<View data={data} answer/>);
        expect(q).not.toContain('Worked answer');
        expect(a).toContain('Worked answer');
        expect(a).toContain(operation === 'add' ? 'translate horizontally' : operation === 'subtract' ? 'From w to z'
            : operation === 'conjugate' ? 'Reflection keeps' : operation === 'power' ? 'De Moivre' : 'dilates it');
        if(data.operation === 'multiply' || data.operation === 'power') {
            expect(a).toContain('scale lengths by '+data.image.scale);
            expect(a).toContain(exactComplex(data.result.point));
        }
    }
});
it.each(['distance','midpoint'] as const)('keeps the same named endpoints and exact %s',quantity=>{
    const data=complexPlaneSegment(quantity,{real:-3,imaginary:2},{real:2,imaginary:-1});
    const q=render(<ComplexSegmentCalculation data={data} answer={false}/>), a=render(<ComplexSegmentCalculation data={data} answer/>);
    expect(q).not.toContain('Worked answer');
    expect(a).toContain(quantity==='distance' ? '√34' : '−1/2 + (1/2)i');
    expect(a).toContain(quantity==='distance' ? 'B − A' : '(A + B)/2');
});
it('rejects inconsistent geometry in all three families',()=>{
    const data = complexPlanePower(polarPlanePoint(2,120),3);
    expect(()=>render(<ComplexOperationConstruction data={{...data,image:{rotation:1,scale:2}}} answer/>)).toThrow('exact geometric image');
    expect(()=>render(<ComplexPointPlot data={{profile:'polar',polar:{...data.left,argument:0}}} answer/>)).toThrow('coordinates');
    const seg=complexPlaneSegment('midpoint',{real:1,imaginary:1},{real:4,imaginary:1});
    expect(()=>render(<ComplexSegmentCalculation data={{...seg,distanceSquared:100}} answer/>)).toThrow('segment measures');
});
