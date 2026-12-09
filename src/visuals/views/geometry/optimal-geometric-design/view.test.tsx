import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import generator from '../../../../generators/geometry/geometric-design-constraints/generator.ts';
import {GeometricDesignTask} from '../geometric-design-tasks.tsx';

it.each(['box', 'rectangular-yard'] as const)('asks for an audit of the proposed %s and shows a verified optimum', profile => {
    const {data} = generator.generate({profile});
    const q = renderToStaticMarkup(<GeometricDesignTask data={data} answer={false} optimize/>);
    const s = renderToStaticMarkup(<GeometricDesignTask data={data} answer optimize/>);
    expect(q).toContain('designer proposes');
    expect(q).not.toContain('Worked answer');
    if (data.kind === 'box') {
        expect(s).toContain(data.cases.at(-1)!.dimensions.join(' × ') + ' = ' + data.exactVolume + ' cm³');
        expect(s).toContain('The proposal uses ' + data.cases.at(-1)!.surface + ' cm²');
        expect(s).toContain(' = ' + data.cases[0]!.surface + ' cm²');
    } else if (data.kind === 'rectangular-yard') {
        expect(s).toContain(` = ${data.alternateArea} m², below the bound`);
        expect(s).toContain(`${data.side} × ${data.side} = ${data.area} m²`);
    }
});
