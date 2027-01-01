import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isTriangleSideAngleAttributesProblem, triangleClasses} from '../../../types/geometry-classification.ts';
import {TriangleSideAngleAttributesGenerator} from './generator.ts';

it('draws all physically possible joint triangle classes from exact squared sides', () => {
    const generator = new TriangleSideAngleAttributesGenerator();
    const classes = new Set<string>();
    for (let seed = 0; seed < 120; seed++) {
        setSeed(seed);
        const {data} = generator.generate();
        expect(isTriangleSideAngleAttributesProblem(data)).toBe(true);
        const {sideClass, angleClass, largestAngleVertex} = triangleClasses(data);
        classes.add(`${sideClass}/${angleClass}`);
        expect(data.squaredSides[(largestAngleVertex + 1) % 3]).toBe(Math.max(...data.squaredSides));
        setSeed(seed);
        expect(generator.generate()).toEqual({data});
    }
    expect(classes).toEqual(new Set(['equilateral/acute', 'isosceles/acute', 'isosceles/right', 'isosceles/obtuse',
        'scalene/acute', 'scalene/right', 'scalene/obtuse']));
});

it('rejects degenerate and impossible side inventories', () => {
    const base = {kind: 'triangle-side-angle-attributes', rotationDegrees: 0};
    expect(isTriangleSideAngleAttributesProblem({...base, squaredSides: [1, 4, 9]})).toBe(false);
    expect(isTriangleSideAngleAttributesProblem({...base, squaredSides: [2, 8, 18]})).toBe(false);
    expect(isTriangleSideAngleAttributesProblem({...base, squaredSides: [1, 4, 16]})).toBe(false);
    expect(isTriangleSideAngleAttributesProblem({...base, squaredSides: [0, 4, 4]})).toBe(false);
});
