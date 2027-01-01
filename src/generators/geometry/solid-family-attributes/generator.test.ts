import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isSolidFamilyAttributesProblem} from '../../../types/geometry-classification.ts';
import {SolidFamilyAttributesGenerator} from './generator.ts';
import {solidFamilies} from './spec.ts';

const generator = new SolidFamilyAttributesGenerator();

it.each(solidFamilies.map(([, family]) => family))('draws two varied %s examples and a contrasted third solid', family => {
    const contrasts = new Set<string>();
    const silhouettes = new Set<string>();
    for (let seed = 0; seed < 70; seed++) {
        setSeed(seed);
        const {data} = generator.generate({family});
        expect(isSolidFamilyAttributesProblem(data)).toBe(true);
        const selected = data.solids.filter(solid => solid.family === family);
        expect(selected).toHaveLength(2);
        expect(selected[0]!.radius).not.toBe(selected[1]!.radius);
        expect(Math.sign(selected[0]!.tiltDegrees)).not.toBe(Math.sign(selected[1]!.tiltDegrees));
        contrasts.add(data.solids.find(solid => solid.family !== family)!.family);
        silhouettes.add(JSON.stringify(selected));
        setSeed(seed);
        expect(generator.generate({family})).toEqual({data});
    }
    expect(contrasts.size).toBe(4);
    expect(silhouettes.size).toBeGreaterThan(30);
});

it('rejects unknown families and unreconstructable shape data', () => {
    expect(() => generator.generate({})).toThrow('family');
    expect(() => generator.generate({family: 'box' as never})).toThrow('supported');
    const {data} = generator.generate({family: 'prism'});
    const invalid = data.solids.map(shape => shape.family === 'prism' ? {...shape, baseSides: 2} : shape);
    expect(isSolidFamilyAttributesProblem({...data, solids: invalid})).toBe(false);
});
