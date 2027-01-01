import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {spec as activeTargets} from '../../../spec/kmk/secondary-msa.ts';
import {DecimalAlgorithmTracesGenerator} from './generator.ts';
import {DecimalAlgorithmTracesGeneratorSchema as schema, spec} from './spec.ts';

it('selects exactly one written algorithm and its observed zero scope for each active KMK target', () => {
    const source = new DecimalAlgorithmTracesGenerator();
    const id = 'KMK.MSA22.im.a6r-evaluate-decimal-method~';
    const targets = activeTargets.filter(target => target.id.startsWith(id));
    const profiles = [
        [Area.AdditionStandardAlgorithm, 'addition', Scope.NumbersWithZero],
        [Area.SubtractionStandardAlgorithm, 'subtraction', Scope.NumbersWithZero],
        [Area.MultiplicationStandardAlgorithm, 'multiplication', Scope.NumbersWithoutZero],
        [Area.DivisionStandardAlgorithm, 'division', Scope.NumbersWithZero]
    ] as const;
    expect(targets).toHaveLength(profiles.length);
    expect(spec.generalLabels).toEqual([Scope.Base10, Scope.DecimalNumbers, Scope.NumbersWithoutNegatives, Scope.TwoOperands]);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const [area, operation, zeroScope] of profiles) {
        const matching = targets.filter(target => target.labels.includes(area));
        expect(matching, operation).toHaveLength(1);
        const draw = generateWithLabels(source, matching[0]!.labels, spec);
        expect(draw?.data.operation).toBe(operation);
        expect(draw?.labels).toContain(area);
        expect(draw?.labels).toContain(zeroScope);
        expect(draw?.labels).not.toContain(zeroScope === Scope.NumbersWithZero ? Scope.NumbersWithoutZero : Scope.NumbersWithZero);
    }
});
