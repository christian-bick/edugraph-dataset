import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {AlgebraEquationsGenerator} from '../../../generators/algebra/algebra-equations/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import {isTwoStepEquationProblem} from '../../../types/problem-guards/algebra-two-step-equation.ts';
import {TwoStepEquationModelBody} from './two-step-equation-model.tsx';

it('asks for a model and unit and shows both inverse steps only in the contextual solution', () => {
    const generator = new AlgebraEquationsGenerator();
    const stories = new Set<string>();
    for (let seed = 0; seed < 16; seed++) {
        setSeed(seed);
        const {data} = generator.generate({relation: 'two-step-model'});
        if (!isTwoStepEquationProblem(data) || !data.twoStep.story) throw new Error('Expected contextual two-step evidence.');
        stories.add(data.twoStep.story.kind);
        const question = renderToStaticMarkup(<TwoStepEquationModelBody data={data} isSolutionView={false} />);
        const solution = renderToStaticMarkup(<TwoStepEquationModelBody data={data} isSolutionView />);
        expect(question).toContain('data-role="two-step-model-prompt"');
        expect(question).not.toContain('data-role="two-step-equation-work"');
        expect(solution.match(/data-role="equation-inverse-step"/g)).toHaveLength(2);
        expect(solution).toContain('data-role="two-step-original-check"');
        expect(solution).toContain(data.twoStep.story.kind === 'taxi-fare' ? 'measured in miles' : 'measured in dollars');
    }
    expect(stories).toEqual(new Set(['taxi-fare', 'ticket-bundle']));
});
