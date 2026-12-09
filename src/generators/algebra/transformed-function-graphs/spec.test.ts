import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-f-bf.ts';
import {TransformedFunctionGraphsGenerator} from './generator.ts';
import {spec} from './spec.ts';

it('provides the single mathematical family used by all three transformation leaves', () => {
    expect(spec.generalLabels).toEqual([Area.FunctionTransformation]);
    const targets = [...implementationTodos, ...activeTargets].filter(t => t.id.startsWith('F-BF.B.3-') && t.labels.includes(Area.FunctionTransformation));
    expect(targets).toHaveLength(3);
    for (const {labels} of targets) expect(generateWithLabels(new TransformedFunctionGraphsGenerator(), labels)?.data.investigation).toHaveLength(2);
});
