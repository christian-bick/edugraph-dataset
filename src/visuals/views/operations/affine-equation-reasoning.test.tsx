import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {SingleVariableAffineEquationsGenerator} from '../../../generators/algebra/single-variable-affine-equations/generator.ts';
import type {SingleVariableAffineProblem} from '../../../types/problems.ts';
import {EquationStepExplanationCore} from './equation-step-explanation/view.tsx';
import {EquationMethodJustificationCore} from './equation-method-justification/view.tsx';

const generator = new SingleVariableAffineEquationsGenerator();
function render(data: SingleVariableAffineProblem, task: 'steps' | 'method', isSolutionView: boolean) {
    const common = {isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic' as const, data, labels: []}};
    return renderToStaticMarkup(task === 'steps'
        ? <EquationStepExplanationCore payload={{...common, viewId: 'equation-step-explanation'}}/>
        : <EquationMethodJustificationCore payload={{...common, viewId: 'equation-method-justification'}}/>);
}

describe('justifying an affine equation chain', () => {
    it('supplies the chain without warrants in question mode and warrants every transition in the solution', () => {
        setSeed(12);
        const {data} = generator.generate({profile: 'reason', shape: 'unrestricted', rewrite: 'none'});
        const question = render(data, 'steps', false), solution = render(data, 'steps', true);
        expect(question.match(/<li>/g)?.length).toBe(data.reductions.length + 1);
        expect(question).toContain('Assume <i>x</i> solves the first equation');
        expect(question).not.toContain('The divisor');
        expect(question).not.toContain('Subtract the same');
        expect(solution).toContain('leaves equal quantities');
        expect(solution).toContain('is nonzero, so dividing both equal quantities by it preserves equality');
        expect(solution.match(/<li>/g)?.length).toBe(data.reductions.length + 1);
    });
    it('separates the proposed actions from a written necessity argument and a concrete original-equation check', () => {
        setSeed(14);
        const {data} = generator.generate({profile: 'reason', shape: 'unrestricted', rewrite: 'none'});
        const question = render(data, 'method', false), solution = render(data, 'method', true);
        expect(question).toContain('Proposed method');
        expect(question).toContain('Write a direct argument in words');
        expect(question).not.toContain('only solution');
        expect(solution).toContain('any solution must be');
        expect(solution).toContain('into the original equation');
        expect(solution).toContain('The left side equals');
        expect(solution).toContain('and is its only solution');
        expect(solution).toContain('is nonzero');
    });
    it('can present the full producer contract, including distribution, collection and nonunique outcomes', () => {
        const outcomes = new Set<string>();
        for (let seed = 0; seed < 40; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile: 'classify', shape: 'both', rewrite: 'none'});
            const solution = render(data, 'method', true);
            expect(render(data, 'steps', true)).toContain('distributive law');
            expect(solution).toContain('Adding the coefficients of like terms');
            if (data.solution.kind === 'none') expect(solution).toContain('has no solution');
            if (data.solution.kind === 'all') expect(solution).toContain('transformations are reversible');
            outcomes.add(data.solution.kind);
        }
        expect(outcomes).toEqual(new Set(['one', 'none', 'all']));
    });
});
