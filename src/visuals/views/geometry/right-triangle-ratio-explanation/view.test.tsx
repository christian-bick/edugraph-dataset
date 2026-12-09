import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import generator from '../../../../generators/geometry/right-triangle-ratio-relations/generator.ts';
import {RightTriangleRatioExplanationTask} from '../right-triangle-ratio-tasks.tsx';

it.each(['sine', 'cosine', 'tangent'] as const)('draws the %s triangles on the same scale and labels both endpoints', ratio => {
    const sample = generator.generate({profile: {family: 'generic', ratio}}).data;
    for (const similarityScale of [2,3,4]) {
        const data = {...sample, similarityScale};
        const q = renderToStaticMarkup(<RightTriangleRatioExplanationTask data={data} answer={false} complement={false}/>);
        const s = renderToStaticMarkup(<RightTriangleRatioExplanationTask data={data} answer complement={false}/>);
        const legs = [...q.matchAll(/data-triangle="(?:original|image)" d="M ([\d.]+) ([\d.]+) L ([\d.]+) [\d.]+ L [\d.]+ ([\d.]+) Z"/g)]
            .map(([,left,bottom,right,top]) => [Number(right)-Number(left), Number(bottom)-Number(top)]);
        expect(legs).toHaveLength(2);
        for (const i of [0,1]) expect(legs[1]![i]! / legs[0]![i]!).toBeCloseTo(similarityScale, 8);
        for (const side of ['A′B′', 'B′C′', 'A′C′']) expect(q).toContain(side + ' = ');
        expect(q).not.toContain('similar by AA');
        expect(s).toContain('similar by AA');
        expect(s).toContain('k = ' + similarityScale);
    }
});
