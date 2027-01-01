import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {spec as activeTargets} from '../../../spec/kmk/secondary-msa.ts';
import {isLocusIntersectionConstraintsProblem} from '../../../types/problem-guards/locus-intersection-constraints.ts';
import {LocusIntersectionConstraintsGenerator} from './generator.ts';
import {LocusIntersectionConstraintsGeneratorSchema as schema, spec} from './spec.ts';

it('selects the exact two authored locus arrangements by the given geometric objects', () => {
    const targets = activeTargets.filter(({id}) => id.includes('-locus-solutions~'));
    expect(targets).toHaveLength(2);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(spec.generalLabels).toEqual([Area.LocusIntersectionConstruction, Area.IntersectionRelation, Area.SolutionSet]);
    for (const {labels} of targets) {
        const mode = labels.includes(Area.Line) ? 'line-circle' : 'two-circles';
        expect(schema.arrangement[1](labels)).toBe(mode);
        const drawn = generateWithLabels(new LocusIntersectionConstraintsGenerator(), labels);
        expect(isLocusIntersectionConstraintsProblem(drawn?.data)).toBe(true);
        expect(drawn?.data.arrangement).toBe(mode);
    }
});
