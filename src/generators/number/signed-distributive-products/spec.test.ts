import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {finalizeAnnotationLabels, resolvedAnnotationAreas} from '../../../lib/final-annotations.ts';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {SignedDistributiveProductsGenerator} from './generator.ts';
import {spec} from './spec.ts';

it('supports the approved signed-product target and supplies complete numeric annotations', () => {
    const targets = [...activeTargets, ...implementationTodos].filter(target => target.id.startsWith('7.NS.A.2a-derive-product-signs~'));
    expect(targets).toHaveLength(1);
    const [{labels: targetLabels}] = targets;
    expect(targetLabels).toContain(Ability.ProcedureDerivation);
    expect(spec.generalLabels).toEqual(expect.arrayContaining([
        Area.DistributiveLaw, Area.Multiplication, Area.Addition, Area.RulesOfSigns, Scope.RationalNumbers, Scope.NumbersWithNegatives
    ]));
    expect(spec.generalLabels).not.toContain(Ability.ProcedureDerivation);
    const sample = generateWithLabels(new SignedDistributiveProductsGenerator(), targetLabels);
    expect(sample?.data.kind).toBe('signed-distributive-products');
    expect(sample?.labels).toEqual([]);
    const supplied = [...spec.generalLabels!, Ability.ProcedureDerivation];
    const labels = finalizeAnnotationLabels(supplied);
    expect(labels).toEqual(expect.arrayContaining([Scope.ThreeOperands, Scope.FourOperands, Scope.NumbersWithZero, Scope.NumbersSmaller5]));
    expect(assessLabelDependencyCoverage({
        kind: 'sample', generatorId: spec.generatorId, viewId: 'signed-product-rule-derivation',
        labels, resolvedAreas: resolvedAnnotationAreas(supplied)
    }).failures).toEqual([]);
});
