import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-s-id.ts';
import generator from './generator.ts';

it('selects fitting, prediction, family choice and Pearson cases for the ten corresponding high-school rows', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(t => /^S-ID\.(B\.6[ac]|C\.8)-/.test(t.id));
    expect(targets).toHaveLength(10);
    for (const {id, labels} of targets) {
        const exponential = labels.includes(Area.ExponentialExpressionDependence);
        const expected = id.includes('choose-') ? 'compare-families' : id.includes('correlation-') ? 'correlation' :
            id.includes('solve-') ? (exponential ? 'predict-exponential' : 'prediction') : exponential ? 'fit-exponential' : 'fit-affine';
        expect(generateWithLabels(generator, labels)?.data.profile).toBe(expected);
    }
});
