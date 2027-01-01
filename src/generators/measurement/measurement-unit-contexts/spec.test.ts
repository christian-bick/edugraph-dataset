import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {spec as primary} from '../../../spec/kmk/primary.ts';
import {spec as esa} from '../../../spec/kmk/secondary-esa.ts';
import {spec as msa} from '../../../spec/kmk/secondary-msa.ts';
import {isMeasurementUnitChoiceProblem} from '../../../types/problem-guards/measurement-unit-choice.ts';
import {MeasurementUnitContextsGenerator} from './generator.ts';
import {MeasurementUnitContextsGeneratorSchema as schema, spec} from './spec.ts';

it('selects all 23 named target profiles across four original source definitions', () => {
    const sourceIds = ['KMK.P22.i1.x2f-choose-repeatable-unit', 'KMK.P22.i1.x3y-choose-practical-unit',
        'KMK.ESA22.ie.u7y-choose-unit', 'KMK.MSA22.im.r4u-choose-unit'];
    const targets = [...primary, ...esa, ...msa].filter(({id}) => sourceIds.some(sourceId => id.startsWith(`${sourceId}~`)));
    expect(targets).toHaveLength(23);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    const kinds = new Set<string>();
    for (const {labels} of targets) {
        const stub = generateWithLabels(new MeasurementUnitContextsGenerator(), labels);
        expect(isMeasurementUnitChoiceProblem(stub?.data)).toBe(true);
        const kind = stub!.data.kind;
        expect(kind).toBe(labels.includes(Area.Iteration) ? 'repeatable-unit-choice'
            : labels.includes(Scope.DegreeScale) ? 'turn-unit-choice' : 'scaled-unit-choice');
        kinds.add(kind);
    }
    expect(kinds.size).toBe(3);
    const target = targets[0]!.labels;
    expect(spec.compatibility![0]!.predicate({
        exact: (scope, label) => scope === 'generator' ? label === Area.Iteration : target.includes(label),
        has: (scope, label) => scope === 'generator' ? label === Area.Iteration : target.includes(label)
    })).toBe(true);
});
