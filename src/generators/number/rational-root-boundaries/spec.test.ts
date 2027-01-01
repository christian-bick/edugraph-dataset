import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {spec as msa} from '../../../spec/kmk/secondary-msa.ts';
import {isRationalRootBoundaryProblem} from '../../../types/problem-guards/rational-root-boundary.ts';
import {RationalRootBoundariesGenerator} from './generator.ts';
import {RationalRootBoundariesGeneratorSchema as schema, spec} from './spec.ts';

it('supplies the mathematical claims for the exact MSA closure target', () => {
    const targets = msa.filter(({id}) => id.includes('-need-irrationals~'));
    expect(targets).toHaveLength(1);
    expect(spec.generalLabels).toEqual([Area.OperationClosure, Area.NumberSystemRelations, Area.Root, Scope.IrrationalNumbers]);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(isRationalRootBoundaryProblem(generateWithLabels(new RationalRootBoundariesGenerator(), targets[0]!.labels)?.data)).toBe(true);
});
