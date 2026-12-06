import {resolve} from 'node:path';
import {describe, expect, it} from 'vitest';
import {loadGeneratorCatalog, loadViewCatalog} from '../../../../lib/generation.ts';
import {matchTargets} from '../../../../lib/matching.ts';
import {spec as lengthMeasurementSource} from '../../../../spec/ccss/grade-01.ts';
import {spec as lengthEstimationSource} from '../../../../spec/ccss/grade-02.ts';

describe('length-estimation task participation', () => {
    it('retains the four estimation routes without admitting exact unit-measurement tasks', async () => {
        const [generators, views] = await Promise.all([
            loadGeneratorCatalog(undefined, undefined, new Map([
                ['measurement-length-estimation', resolve(import.meta.dirname,
                    '../../../../generators/measurement/measurement-length-estimation/spec.ts')]
            ])),
            loadViewCatalog(undefined, undefined, new Map([
                ['measure-length-estimate', resolve(import.meta.dirname, 'spec.ts')]
            ]))
        ]);
        const targets = [...lengthMeasurementSource, ...lengthEstimationSource];
        expect(targets.some(target => target.id.startsWith('1.MD.A.2-measure-length~'))).toBe(true);
        const tuples = matchTargets(targets, generators, views).tuples;
        expect(tuples.map(tuple => tuple.target.id).sort()).toEqual([
            ...lengthEstimationSource.filter(target => target.id.startsWith('2.MD.A.3-estimate-metric-lengths~')
                || target.id.startsWith('2.MD.A.3-estimate-imperial-lengths~'))
        ].map(target => target.id).sort());
        expect(tuples).toHaveLength(4);
    });
});
