import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {finalizeAnnotationLabels} from '../../../lib/final-annotations.ts';
import {assertLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {ApproximateMeasureStoriesGeneratorSchema, spec} from './spec.ts';

it.each([[Area.Addition, 'addition'], [Area.Subtraction, 'subtraction']] as const)
    ('supplies complete operand annotations for %s estimates', (label, operation) => {
        const resolved = extractConfig(ApproximateMeasureStoriesGeneratorSchema, [label, Scope.MinuteIntervals]);
        expect(resolved.config).toEqual({operation, unit: 'minute'});
        const labels = finalizeAnnotationLabels([...spec.generalLabels!, ...resolved.resolvedLabels, Scope.ArabicNumerals]);
        expect(() => assertLabelDependencyCoverage({generatorId: spec.generatorId, viewId: 'measure-approximate-result', labels})).not.toThrow();
    });
