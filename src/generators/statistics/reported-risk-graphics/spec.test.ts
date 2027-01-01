import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {ReportedRiskGraphicsGeneratorSchema, spec} from './spec.ts';

it('provides probability events independent of the graphic used by the view', () => {
    expect(spec.generalLabels).toEqual([Area.ProbabilityEvent]);
    expect(ReportedRiskGraphicsGeneratorSchema).toEqual({});
});
