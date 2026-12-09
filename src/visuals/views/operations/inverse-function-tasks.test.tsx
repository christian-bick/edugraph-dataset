import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import generator from '../../../generators/algebra/invertible-function-relations/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import {FunctionReadInverseTask, FunctionRestrictDomainTask, FunctionVerifyInverseTask, FunctionWriteInverseTask,
    InvertibleFunctionPreimageTask} from './inverse-function-tasks.tsx';

it.each(['attained-output', 'inverse-expression', 'composition', 'correspondence', 'branch'] as const)(
    'renders every leaf for both families and all proposed inverse types in the %s profile', relation => {
        const seen = new Set<string>();
        for (let seed = 0; seed < 100 && seen.size < 6; seed++) {
            setSeed(seed);
            const {data} = generator.generate({relation});
            const key = [data.family, data.candidate.side === data.domain.side, data.candidate.multiplier].join('/');
            if (seen.has(key)) continue;
            seen.add(key);
            for (const answer of [false, true]) {
                const props = {data, answer};
                for (const [component, prompt] of [
                    [<InvertibleFunctionPreimageTask {...props}/>, 'Solve f(x)'],
                    [<FunctionWriteInverseTask {...props}/>, 'Find f⁻¹(y) for an arbitrary output'],
                    [<FunctionVerifyInverseTask {...props}/>, 'Check both compositions'],
                    [<FunctionRestrictDomainTask {...props}/>, 'Give an interval with more than one point']
                ] as const) {
                    const html = renderToStaticMarkup(component);
                    expect(html).toContain(prompt);
                    expect(html.includes('Worked answer')).toBe(answer);
                    expect(html).not.toMatch(/NaN|undefined(?! throughout)/);
                }
                for (const representation of ['table', 'graph'] as const) {
                    const html = renderToStaticMarkup(<FunctionReadInverseTask {...props} representation={representation}/>);
                    expect(html).toContain(representation === 'table' ? '<table' : '<svg');
                    expect(html).toContain('find f⁻¹(');
                    expect(html.includes('Worked answer')).toBe(answer);
                }
                const check = renderToStaticMarkup(<FunctionVerifyInverseTask {...props}/>);
                expect(check.includes(data.candidate.inverse ? 'Yes. Both compositions' : 'No. The two compositions')).toBe(answer);
                if (answer) {
                    expect(check).toContain('g(f(x))');
                    expect(check).toMatch(/f\(g\(/);
                    if (data.candidate.forwardCompositionDomain === 'empty') expect(check).toContain('undefined throughout');
                    if (data.candidate.forwardCompositionDomain === 'edge-only') expect(check).toContain('Only the common endpoint');
                }
            }
        }
        expect(seen.size).toBe(6);
    });

it('rejects a missing domain or a false common-output witness', () => {
    const {data} = generator.generate({relation: 'branch'});
    expect(() => renderToStaticMarkup(<FunctionWriteInverseTask data={{...data, domain: null} as never} answer/>)).toThrow('restricted bijection');
    expect(() => renderToStaticMarkup(<FunctionRestrictDomainTask data={{...data, collision: {...data.collision, output: 100}}} answer/>)).toThrow('restricted bijection');
});
