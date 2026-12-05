import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isCircleMeasureRelationProblem} from '../../../types/problem-guards/circle-measure-relation.ts';
import {CircleMeasureRelationsGenerator} from './generator.ts';

const generator = new CircleMeasureRelationsGenerator();
const profiles = ['area', 'circumference', 'area-circumference'] as const;

it.each(profiles)('generates exact circle dimensions and Pi coefficients for %s', profile => {
    const dimensions = new Set<string>();
    const radii = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({profile});
        expect(data.profile).toBe(profile);
        expect(isCircleMeasureRelationProblem(data)).toBe(true);
        expect(isCircleMeasureRelationProblem({...data, areaPiCoefficient: {...data.areaPiCoefficient, numerator: data.areaPiCoefficient.numerator + 1}})).toBe(false);
        expect(isCircleMeasureRelationProblem({...data, circumferencePiCoefficient: data.radius})).toBe(false);
        dimensions.add(data.dimension);
        radii.add(`${data.radius.numerator}/${data.radius.denominator}`);
    }
    expect(dimensions).toEqual(new Set(['radius', 'diameter']));
    expect(radii.size).toBe(17);
});
