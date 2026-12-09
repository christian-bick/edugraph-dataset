import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {CombinatorialEventSelectionsProblem} from '../../../types/combinatorial-event-problems.ts';
import {isCombinatorialEvent} from '../../../types/problem-guards/combinatorial-event.ts';
import {CombinatorialEventSelectionsGenerator} from './generator.ts';

const generator = new CombinatorialEventSelectionsGenerator();
/** Enumerate distinct configurations without factorials or binomial coefficients. */
function enumerate(d:CombinatorialEventSelectionsProblem) {
    const [a,b] = d.designated, e = d.event, block = new Set<string>();
    let favorable = 0, total = 0;
    function visit(names:string[], next:number) {
        if (names.length === d.k) {
            total++;
            const i = names.indexOf(a), j = names.indexOf(b);
            const matches = e.kind === 'podium' ? i === e.fixedPlace-1 && j >= 0 :
                e.kind === 'lineup' ? e.rule === 'ordered-adjacent' ? j === i+1 : i === 0 && j === d.k-1 :
                    e.rule === 'include-both' ? i >= 0 && j >= 0 : i >= 0 && j < 0;
            if (matches) favorable++;
            return;
        }
        for (let k=next; k<d.entrants.length; k++) {
            const name = d.entrants[k]!;
            if (block.has(name)) continue;
            block.add(name); names.push(name);
            visit(names,e.kind === 'committee' ? k+1 : 0);
            names.pop(); block.delete(name);
        }
    }
    visit([],0);
    return {favorable,total};
}
it.each(['podium','lineup','committee'] as const)('enumerates all favorable and total configurations on the correct %s basis', method => {
    const variants = new Set<string>(), sizes = new Set<number>();
    for (let seed=0; seed<32; seed++) {
        setSeed(seed);
        const {data} = generator.generate({method});
        setSeed(seed);
        expect(generator.generate({method}).data).toEqual(data);
        expect(isCombinatorialEvent(data)).toBe(true);
        const counts = enumerate(data);
        expect(counts).toEqual({favorable:data.favorable.result,total:data.total.result});
        expect(data.probability.numerator*counts.total).toBe(data.probability.denominator*counts.favorable);
        expect(counts.favorable).toBeGreaterThan(0);
        expect(counts.favorable).toBeLessThan(counts.total);
        variants.add(data.event.kind === 'podium' ? String(data.event.fixedPlace) : data.event.rule);
        sizes.add(data.k);
    }
    expect(variants.size).toBeGreaterThan(1); expect(sizes.size).toBeGreaterThan(1);
});
it.each([{},null,{method:'with-replacement'}])('rejects invalid configurations', config => {
    expect(() => generator.generate(config as never)).toThrow('combinatorial-event-selections');
});
