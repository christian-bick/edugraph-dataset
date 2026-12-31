import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {finalizeAnnotationLabels} from '../../../lib/final-annotations.ts';
import {assertLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {ArithmeticKnownFactTransferGeneratorSchema, spec} from './spec.ts';

it.each([
    [Area.Addition, 'addition', Scope.MultipleDigitSmallestOperand],
    [Area.Subtraction, 'subtraction', Scope.MultipleDigitSmallestOperand],
    [Area.Multiplication, 'multiplication', Scope.SingleDigitSmallestOperand],
    [Area.Division, 'division', Scope.SingleDigitSmallestOperand]
] as const)('supplies the operand annotations of the related %s calculation', (area, operation, smallest) => {
    const resolved = extractConfig(ArithmeticKnownFactTransferGeneratorSchema, [area]);
    expect(resolved.config.operation).toBe(operation);
    const labels = finalizeAnnotationLabels([...spec.generalLabels!, ...resolved.resolvedLabels, Scope.ArabicNumerals]);
    expect(labels).toContain(smallest);
    expect(labels.includes(Scope.MultipleDigitDividend)).toBe(operation === 'division');
    expect(() => assertLabelDependencyCoverage({generatorId: spec.generatorId, viewId: 'operations-scaled-facts', labels})).not.toThrow();
});
