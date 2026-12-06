import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {TrapezoidAreaDecompositionGenerator} from '../../../generators/shape/trapezoid-area-decomposition/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import {exactNumericValue} from '../operations/numerical-power-expression-format.tsx';
import {TrapezoidAreaDecompositionView} from './trapezoid-area-decomposition-view.tsx';

it('shows the parallel sides and withholds the cut and both areas until the solution', () => {
    setSeed(14);
    const {data} = new TrapezoidAreaDecompositionGenerator().generate();
    const draw = (isSolutionView: boolean) => renderToStaticMarkup(<TrapezoidAreaDecompositionView data={data} isSolutionView={isSolutionView} />);
    const question = draw(false), solution = draw(true);
    expect(question).toContain('parallel to the marked sides');
    expect(question).toContain('data-role="parallel-side-marks"');
    expect(question).not.toContain('trapezoid-partition-cut');
    expect(question).not.toContain('trapezoid-area-work');
    expect(solution).toContain('trapezoid-partition-cut');
    expect(solution).toContain('Left area:');
    expect(solution).toContain('Right area:');
    expect(solution).toContain(`= ${exactNumericValue(data.totalArea)} ${data.unit}²`);
});
