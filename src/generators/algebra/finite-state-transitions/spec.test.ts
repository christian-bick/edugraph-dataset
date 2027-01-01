import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {spec as activeTargets} from '../../../spec/kmk/upper-secondary.ts';
import {FiniteStateTransitionsGenerator} from './generator.ts';
import {FiniteStateTransitionsGeneratorSchema as schema, spec} from './spec.ts';

it('selects all three exact authored transition profiles and rejects partial profile claims', () => {
    const targets = activeTargets.filter(({id}) => /(?:iterate-transition|interpret-limit|interpret-invariant)~/.test(id));
    expect(targets).toHaveLength(3);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(spec.generalLabels).toEqual([Area.MarkovTransitionMatrix]);
    const operations = new Set<string>();
    for (const {labels} of targets) {
        const profile = labels.includes(Area.StationaryDistribution) ? 'invariant'
            : labels.includes(Area.SequenceConvergence) ? 'limit' : 'power';
        expect(schema.profile[1](labels)).toBe(profile);
        const draw = generateWithLabels(new FiniteStateTransitionsGenerator(), labels);
        expect(draw).toBeDefined();
        operations.add(draw!.data.kind);
    }
    expect(operations.size).toBe(3);
    expect(schema.profile[1]([Area.Iteration])).toBeUndefined();
    expect(() => schema.profile[1]([Area.SequenceConvergence, Area.MatrixStructure, Area.StationaryDistribution])).toThrow(/Unsupported exact label combination/);
});
