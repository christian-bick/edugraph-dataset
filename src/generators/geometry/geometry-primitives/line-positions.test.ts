import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {classifyLinePosition, lineMeetingPoint} from '../../../types/line-position.ts';
import {GeometryPrimitivesGenerator} from './generator.ts';
import {linePositionProfiles} from './line-positions.ts';
import {GeometryPrimitivesGeneratorSchema} from './spec.ts';

it.each(linePositionProfiles)('generates exact line-position evidence for %j', (labels, primitive) => {
    const generator = new GeometryPrimitivesGenerator();
    expect(GeometryPrimitivesGeneratorSchema.primitive[1]([...labels])).toBe(primitive);
    const linePairs = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {kind, first, second} = generator.generate({primitive})!.data.position!;
        expect(classifyLinePosition(first, second)).toBe(kind);
        expect(first.name).not.toBe(second.name);
        if (kind === 'parallel') expect(lineMeetingPoint(first, second)).toBeUndefined();
        else expect(lineMeetingPoint(first, second)).toEqual(first.through);
        linePairs.add(JSON.stringify([first, second]));
    }
    expect(linePairs.size).toBeGreaterThan(30);
});
