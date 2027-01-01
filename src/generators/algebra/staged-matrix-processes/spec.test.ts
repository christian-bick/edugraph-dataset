import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {spec as activeTargets} from '../../../spec/kmk/upper-secondary.ts';
import {StagedMatrixProcessesGenerator} from './generator.ts';
import {StagedMatrixProcessesGeneratorSchema as schema, spec} from './spec.ts';

it('selects one of the two authored matrix process profiles', () => {
    const targets = activeTargets.filter(({id}) => id.startsWith('KMK.AHR12.l1.e5p-model-'));
    expect(targets).toHaveLength(2);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(spec.generalLabels).toEqual([Area.AlgebraicModeling, Area.RowColumnProduct]);
    for (const {labels} of targets) {
        const expected = labels.includes(Area.MatrixInverse) ? 'reversal' : 'composition';
        expect(schema.profile[1](labels)).toBe(expected);
        expect(generateWithLabels(new StagedMatrixProcessesGenerator(), labels)?.data.kind).toBe(`matrix-process-${expected}`);
    }
    expect(() => schema.profile[1]([Area.MatrixConformability, Area.MatrixInverse])).toThrow(/Unsupported exact label combination/);
});
