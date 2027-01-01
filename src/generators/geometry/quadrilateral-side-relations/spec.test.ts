import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {QuadrilateralSideRelationsGeneratorSchema, spec} from './spec.ts';

it('selects the exact family for each authored side-property variant', () => {
    expect(spec.generalLabels).toEqual([Area.ShapeClassification, Scope.ShapeAttributes]);
    const cases = [
        [Area.Parallelogram, Area.ParallelismRelation],
        [Area.Trapezoid, Area.ParallelismRelation],
        [Area.Kite]
    ];
    for (const labels of cases) {
        const [domain] = normalizeSchemaChoices(QuadrilateralSideRelationsGeneratorSchema, labels, 'generator');
        expect(domain?.alternatives.map(choice => [...choice.labels].sort())).toEqual([[...labels].sort()]);
    }
    expect(findSchemaFallbackContractIssues(QuadrilateralSideRelationsGeneratorSchema)).toEqual([]);
});
