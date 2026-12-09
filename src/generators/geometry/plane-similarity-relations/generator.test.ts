import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {transformPoint} from '../plane-motion-math.ts';
import {PlaneSimilarityRelationsGenerator} from './generator.ts';

it('certifies a dilation followed by rigid motions or rules out every common sorted-side ratio', () => {
    const kinds = new Set<number | null>();
    const generator = new PlaneSimilarityRelationsGenerator();
    for (let seed = 0; seed <= 45; seed++) {
        setSeed(6301 * seed);
        const {data} = generator.generate();
        kinds.add(data.similarity?.scale ?? null);
        const a = [...data.sourceSquared].sort((x, y) => x - y);
        const b = [...data.imageSquared].sort((x, y) => x - y);
        if (!data.similarity) {
            expect(a.some((value, i) => value * b[0]! !== b[i]! * a[0]!)).toBe(true);
            continue;
        }
        const {scale, quarterTurns, translation} = data.similarity;
        expect(data.image).toEqual(data.source.map(p => transformPoint(
            transformPoint(transformPoint(p, {kind: 'dilation', scale}), {kind: 'rotation', quarterTurns}),
            {kind: 'translation', offset: translation}
        )));
        expect(b).toEqual(a.map(squared => squared * scale ** 2));
    }
    expect(kinds).toEqual(new Set([null, 1, 2]));
});
