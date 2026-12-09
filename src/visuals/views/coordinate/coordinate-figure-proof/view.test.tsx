import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import generator from '../../../../generators/coordinate/coordinate-figure-proof-relations/generator.ts';
import {CoordinateFigureProof} from './view.tsx';
it.each(['rectangle', 'circle', 'parallelogram'] as const)('presents a written direct proof for %s', figure => {
    const data = generator.generate({figure}).data;
    const question = renderToStaticMarkup(<CoordinateFigureProof data={data} answer={false} />);
    const solution = renderToStaticMarkup(<CoordinateFigureProof data={data} answer />);
    expect(question).not.toContain('Worked answer');
    expect(question).toContain('words');
    expect(question).not.toContain('counterexample');
    expect(solution).toContain(figure === 'rectangle' ? 'AC²' : figure === 'circle' ? 'OP²' : 'Its midpoint is');
    expect(solution).not.toMatch(/NaN|undefined/);
});
