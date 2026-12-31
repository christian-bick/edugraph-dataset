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
            ...spec.generalLabels!, Scope.NumbersSmaller5, Ability.ConceptClassification, Scope.TabularAlgebraicRepresentation
        ].sort()
    }).failures).toEqual([]);
    const problem = generateWithLabels(new ProportionalityCandidatesGenerator(), [Area.ProportionIdentification, Scope.NumbersSmaller10]);
    expect(problem?.labels).toEqual([Scope.NumbersSmaller10]);
    expect(problem?.data.kind).toBe('proportionality-candidate');
});
