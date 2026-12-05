import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {ProportionalityCandidatesGenerator} from './generator.ts';
import {spec} from './spec.ts';

it('provides a proportion classification candidate without selecting a representation or an Ability', () => {
    expect(spec.generalLabels).toEqual([
        Area.ProportionIdentification, Scope.RationalNumbers,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithZero
    ]);
    expect(assessLabelDependencyCoverage({
        generatorId: spec.generatorId, viewId: 'proportional-relationship-classification',
        kind: 'sample', labels: [
            ...spec.generalLabels!, Ability.ConceptClassification, Scope.TabularAlgebraicRepresentation
        ].sort()
    }).failures).toEqual([]);
    const problem = generateWithLabels(new ProportionalityCandidatesGenerator(), [Area.ProportionIdentification]);
    expect(problem?.labels).toEqual([]);
    expect(problem?.data.proportionClassification.kind).toBe('different-ratios');
});
