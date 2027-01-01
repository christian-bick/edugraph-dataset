import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {isQuadraticFeatureRecordsProblem} from '../../../types/problem-guards/quadratic-feature-records.ts';
import {quadraticFeatureValue} from '../../../types/quadratic-feature-records.ts';
import {QuadraticFeatureRecordsGenerator} from './generator.ts';

const generator = new QuadraticFeatureRecordsGenerator();

it.each([[Area.FunctionExtrema, 'extremum'], [Area.FunctionZeros, 'zeros']] as const)('generates the exact %s feature', (area, feature) => {
    const sample = generateWithLabels(generator, [Area.NumericFunction, Area.QuadraticExpressionDependence, area]);
    expect(sample?.data.feature).toBe(feature);
    expect(sample?.labels).toEqual([area]);
    const scales = new Set<number>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const first = generator.generate({feature});
        setSeed(seed);
        expect(generator.generate({feature})).toEqual(first);
        const {data} = first;
        expect(isQuadraticFeatureRecordsProblem(data)).toBe(true);
        const {x: h, y: k} = data.vertex;
        const x1 = data.scaleInput, x2 = data.verificationInput;
        const reconstructed = (quadraticFeatureValue(data, x1) - k) / (x1 - h) ** 2;
        expect(reconstructed).toBe(data.scale);
        expect(quadraticFeatureValue(data, x2)).toBe(reconstructed * (x2 - h) ** 2 + k);
        expect(Math.abs(x1 - h)).not.toBe(Math.abs(x2 - h));
        expect(data.zeros.every(x => quadraticFeatureValue(data, x) === 0)).toBe(true);
        scales.add(data.scale);
    }
    expect(scales).toEqual(new Set([-3, -2, -1, 1, 2, 3]));
});

it('rejects invalid feature requests and inconsistent exact evidence', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({feature: 'intercept' as 'zeros'})).toThrow(GeneratorValidationError);
    const data = {kind: 'quadratic-feature-records', feature: 'zeros', scale: -2, vertex: {x: -1, y: 8},
        zeros: [-3, 1], scaleInput: 0, verificationInput: -3} as const;
    expect(isQuadraticFeatureRecordsProblem(data)).toBe(true);
    for (const invalid of [null, {...data, feature: 'other'}, {...data, scale: 0}, {...data, zeros: [-3, 0]},
        {...data, verificationInput: -2}, {...data, vertex: {x: 2, y: 8}}, {...data, vertex: {x: -1, y: 7}}]) {
        expect(isQuadraticFeatureRecordsProblem(invalid)).toBe(false);
    }
});
