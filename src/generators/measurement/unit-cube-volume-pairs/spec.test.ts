import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {finalizeAnnotationLabels} from '../../../lib/final-annotations.ts';
import {assertLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {spec, UnitCubeVolumePairsGeneratorSchema} from './spec.ts';

it.each([
    [Area.NumericEquality, Scope.Equal, 'equal'], [Area.NumericInequality, Scope.Greater, 'greater'],
    [Area.NumericInequality, Scope.Less, 'less']
] as const)('resolves %s/%s and provides the counting range', (area, direction, relation) => {
    const resolved = extractConfig(UnitCubeVolumePairsGeneratorSchema, [area, direction]);
    expect(resolved.config).toEqual({relation});
    const labels = finalizeAnnotationLabels([...spec.generalLabels!, ...resolved.resolvedLabels, Scope.ArabicNumerals]);
    expect(() => assertLabelDependencyCoverage({generatorId: spec.generatorId, viewId: 'compare-cube-volumes', labels})).not.toThrow();
});

it('admits a paired comparison only when one complete relation was selected', () => {
    const accepts = (labels: string[]) => spec.compatibility![0].predicate({
        exact: (_scope, label) => labels.includes(label), has: (_scope, label) => labels.includes(label)
    });
    expect(accepts([])).toBe(false);
    expect(accepts([Area.NumericEquality])).toBe(false);
    expect(accepts([Area.NumericEquality, Scope.Equal])).toBe(true);
    expect(accepts([Area.NumericInequality, Scope.Greater])).toBe(true);
    expect(accepts([Area.NumericInequality, Scope.Less])).toBe(true);
});
