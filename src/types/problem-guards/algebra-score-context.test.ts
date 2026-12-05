import {describe, expect, it} from 'vitest';
import {AlgebraExpressionEquivalenceGenerator} from '../../generators/algebra/algebra-expression-equivalence/generator.ts';
import {setSeed} from '../../lib/random.ts';
import {isAlgebraScoreContextProblem} from './algebra-score-context.ts';

describe('algebra score context guard', () => {
    it('binds the offset, multiplier and symbol to the exact original expression', () => {
        setSeed(19);
        const {data} = new AlgebraExpressionEquivalenceGenerator().generate({relation: 'normalization'});
        const source = data.expressions[0].root;
        if (source.kind !== 'binary' || source.left.kind !== 'binary' || source.left.left.kind !== 'number'
            || source.left.right.kind !== 'group' || source.left.right.expression.kind !== 'binary'
            || source.left.right.expression.right.kind !== 'number') throw new Error('Expected the existing normalization shape.');
        const scoreContext = {scoreSymbolId: 'x', adjustmentMultiplier: source.left.left.value,
            preliminaryOffset: source.left.right.expression.right.value};
        expect(isAlgebraScoreContextProblem({...data, scoreContext})).toBe(true);
        expect(isAlgebraScoreContextProblem({...data, scoreContext: {...scoreContext, scoreSymbolId: 'y'}})).toBe(false);
        expect(isAlgebraScoreContextProblem({...data, scoreContext: {...scoreContext, preliminaryOffset: {numerator: 71, denominator: 1}}})).toBe(false);
        expect(isAlgebraScoreContextProblem({...data, scoreContext: undefined})).toBe(false);
    });
});
