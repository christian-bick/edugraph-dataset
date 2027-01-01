import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {ClassifyRandomVariablesCore} from './classify-random-variables/view.tsx';

it.each([0, 1])('distinguishes point mass and interval probability with the same displayed values, seed %i', seed => {
    const data = {kind: 'contrasting-random-variables', quantity: 'length', firstPresetTenths: 45, presetCount: 5,
        recordedPresetOffsets: [2, 1, 4, 2]} as const;
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<ClassifyRandomVariablesCore payload={{
        problem: {type: 'statistics', data, labels: []}, viewId: 'classify-random-variables', targetLabels: [], seed, isSolutionView
    }} />);
    const q = render(false), s = render(true);
    expect(q).toContain('nearest 0.1 cm');
    expect(q).toContain('4.45 cm');
    expect(q).toContain('4.95 cm');
    expect(q.match(/>4\.7<\/td>/g)).toHaveLength(4);
    expect(q).not.toContain('data-role="discrete-classification"');
    expect(s).toContain(`Model ${seed % 2 ? 'B' : 'A'} is discrete`);
    expect(s).toContain(`Model ${seed % 2 ? 'A' : 'B'} is continuous`);
    expect(s).toContain('probability 1/5');
    expect(s).toContain('single point with probability zero');
    expect(s).toContain('4.65 cm');
    expect(s).toContain('4.75 cm');
    expect(s).toContain('same possible readings with the same probabilities');
});
