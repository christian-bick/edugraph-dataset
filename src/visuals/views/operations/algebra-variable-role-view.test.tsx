import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {AlgebraVariableModelsGenerator} from '../../../generators/algebra/algebra-variable-models/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {AlgebraVariableUseProblem} from '../../../types/problems.ts';
import {AlgebraVariableRoleExampleCore} from './algebra-variable-role-example/view.tsx';
import {AlgebraVariableRoleUseCore} from './algebra-variable-role-use/view.tsx';
import {VariableVariationInterpretation} from './algebra-variable-role-view.tsx';
import {
    variableMeaningBinary as binary,
    variableMeaningFixture as fixture,
    variableMeaningNumber as number,
    variableMeaningVariable as variable
} from './algebra-variable-meaning-fixtures.ts';

const unknown = fixture('particular-unknown', 'nonnegative-integers', 'count',
    binary('sum', 'addition', variable('left'), number('three', 3)), number('ten', 10));
const general = fixture('arbitrary-generalized-number', 'rational-numbers', 'number',
    binary('sum', 'addition', variable('first'), variable('second')),
    binary('product', 'multiplication', number('two', 2), variable('third')));
setSeed(64);
const varying = new AlgebraVariableModelsGenerator().generate({role: 'varying-quantity'}).data;
if (varying.kind !== 'algebra-variable-variation') throw new Error('Expected the varying fixture.');

function payload(data: AlgebraVariableUseProblem, isSolutionView: boolean) {
    return {problem: {type: 'arithmetic' as const, data, labels: []}, targetLabels: [], seed: 1, isSolutionView};
}

function useRole(data: AlgebraVariableUseProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<AlgebraVariableRoleUseCore payload={{...payload(data, isSolutionView), viewId: 'algebra-variable-role-use'}} />);
}

function example(data: AlgebraVariableUseProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<AlgebraVariableRoleExampleCore payload={{...payload(data, isSolutionView), viewId: 'algebra-variable-role-example'}} />);
}

describe('write the relation using a letter', () => {
    it('states the fixed situation in words and reveals its original condition and unique value', () => {
        const question = useRole(unknown, false);
        const solution = useRole(unknown, true);
        expect(question).toContain('one fixed situation');
        expect(question).toContain('the number of tokens in a bag');
        expect(question).toContain('nonnegative integers');
        expect(question).not.toContain('data-role="variable-role-relation"');
        expect(solution).toContain('data-role="variable-role-relation"');
        expect(solution).toContain('The condition fixes one value,');
        expect(solution).toContain('= 7.');
    });

    it('asks for an identity across a domain and preserves the universal meaning', () => {
        const question = useRole(general, false);
        const solution = useRole(general, true);
        expect(question).toContain('give the same result for every allowed starting value');
        expect(question).toContain('rational numbers');
        expect(solution).toContain('The relation is an identity.');
        expect(solution).toContain('for every allowed value');
    });

    it('withholds the shape of the varying equation until the learner has modelled the given context', () => {
        const question = useRole(varying, false);
        const solution = useRole(varying, true);
        expect(question).toContain('data-role="covariation-situation"');
        expect(question).toContain('data-role="varying-input-domain"');
        expect(question).not.toContain('data-role="covariation-equation"');
        expect(question).not.toContain('data-role="varying-value-examples"');
        expect(solution).toContain('data-role="covariation-equation"');
        expect(solution).toContain('data-role="varying-value-examples"');
        expect(solution).toContain('changes with it');
    });
});

describe('invent an example of a variable role', () => {
    it.each([
        [unknown, 'fixed unknown'],
        [general, 'general number'],
        [varying, 'varying quantity']
    ] as const)('leaves the example for the learner and provides a valid example in Solution Mode', (data, name) => {
        const question = example(data, false);
        const solution = example(data, true);
        expect(question).toContain(name);
        expect(question).not.toContain('One example');
        expect(question).not.toContain('data-role="variable-role-relation"');
        expect(solution).toContain('One example');
        expect(solution).toContain('data-role="variable-role-relation"');
    });

    it('allows the interpretation projection to explain the varying member of its full contract', () => {
        const html = renderToStaticMarkup(<VariableVariationInterpretation data={varying} isSolutionView={true} />);
        expect(html).toContain('Interpret the letters');
        expect(html).toContain('data-role="varying-value-examples"');
    });

    it('rejects a varying model whose example rows no longer agree with its validated relationship', () => {
        const [first, second] = varying.model.table;
        const malformed = {...varying, model: {...varying.model, table: [first, {...second, value: first.value}] as const}};
        expect(() => useRole(malformed, true)).toThrow('verified variable-role model');
        expect(() => example(malformed, false)).toThrow('verified variable-role model');
    });
});
