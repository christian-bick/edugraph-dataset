import {describe, expect, it} from 'vitest';
import {AlgebraCovariationGenerator} from '../../generators/algebra/algebra-covariation/generator.ts';
import {setSeed} from '../../lib/random.ts';
import {isAlgebraCovariationProblem} from './algebra-covariation.ts';
import {hasDirectProportion} from './direct-proportion.ts';

describe('direct proportion witnesses', () => {
    it('recognizes the visible origin, unit and comparison rows in the direct profile', () => {
        const generator = new AlgebraCovariationGenerator();
        for (let seed = 0; seed < 12; seed++) {
            setSeed(seed);
            const {data} = generator.generate({relations: 'direct-proportion'});
            expect(isAlgebraCovariationProblem(data)).toBe(true);
            expect(hasDirectProportion(data)).toBe(true);
        }
    });

    it('rejects a missing profile, incorrect row reference, nonzero intercept or unplotted witness', () => {
        setSeed(12);
        const {data} = new AlgebraCovariationGenerator().generate({relations: 'direct-proportion'});
        const proof = data.directProportion!;
        expect(hasDirectProportion({...data, directProportion: undefined})).toBe(false);
        expect(hasDirectProportion({...data, directProportion: {...proof, unitRowId: proof.comparisonRowId}})).toBe(false);
        expect(hasDirectProportion({
            ...data, equation: {...data.equation, intercept: {numerator: 1, denominator: 1}}
        })).toBe(false);
        const [origin, unit] = data.graph.tablePoints;
        expect(hasDirectProportion({...data, graph: {...data.graph, tablePoints: [origin, unit]}})).toBe(false);
    });
});
