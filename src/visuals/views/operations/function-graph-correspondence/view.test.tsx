import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {FunctionCorrespondencesGenerator} from '../../../../generators/algebra/function-correspondences/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {FunctionGraphCorrespondenceCore} from './view.tsx';

it('shows either option first without revealing which belongs on the graph', () => {
    setSeed(12);
    const {data} = new FunctionCorrespondencesGenerator().generate({correspondence: 'coordinates'});
    const {present, absent} = data.membership;
    const presentText = `(${present.x}, ${present.y})`;
    const absentText = `(${absent.x}, ${absent.y})`;
    const render = (seed: number, isSolutionView: boolean) => renderToStaticMarkup(
        <FunctionGraphCorrespondenceCore payload={{
            viewId: 'function-graph-correspondence', problem: {type: 'arithmetic', data, labels: []},
            seed, targetLabels: [], isSolutionView
        }} />
    );
    expect(render(0, false)).toContain(`Which of ${presentText} and ${absentText}`);
    const swapped = render(1, false);
    expect(swapped).toContain(`Which of ${absentText} and ${presentText}`);
    expect(swapped).not.toContain('The rule gives');
    expect(render(1, true)).toContain(`so ${presentText} appears on the graph`);
});
