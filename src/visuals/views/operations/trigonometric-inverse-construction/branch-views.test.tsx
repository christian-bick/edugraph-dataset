import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import generator from '../../../../generators/algebra/invertible-function-relations/generator.ts';
import {FunctionReadInverseTask, FunctionRestrictDomainTask, FunctionVerifyInverseTask, FunctionWriteInverseTask, InverseConstructionTask, InvertibleFunctionPreimageTask} from '../inverse-function-tasks.tsx';

it.each(['sine-branch', 'cosine-branch', 'tangent-branch', 'branch'] as const)('renders all O7 tasks in both modes for %s', relation => {
    const {data} = generator.generate({relation});
    for (const answer of [false, true]) {
        for (const Task of [FunctionRestrictDomainTask, FunctionVerifyInverseTask, FunctionWriteInverseTask, InverseConstructionTask, InvertibleFunctionPreimageTask]) {
            const html = renderToStaticMarkup(<Task data={data} answer={answer}/>);
            expect(html.includes('Worked answer')).toBe(answer);
        }
        for (const representation of ['graph', 'table'] as const) {
            const html = renderToStaticMarkup(<FunctionReadInverseTask data={data} answer={answer} representation={representation}/>);
            expect(html).toContain(representation === 'table' ? '<table' : '<svg');
        }
    }
    const solution = renderToStaticMarkup(<InverseConstructionTask data={data} answer/>);
    expect(solution).toContain('strict');
    if (relation === 'tangent-branch') expect(solution).toContain('vertical asymptotes');
    if (relation === 'cosine-branch') expect(solution).toContain('falls strictly');
    if (relation === 'sine-branch') expect(solution).toContain('rises strictly');
});
