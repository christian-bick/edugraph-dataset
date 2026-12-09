import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {TrigonometricModelEquationsGenerator} from '../../../generators/algebra/trigonometric-model-equations/generator.ts';
import {CalculatorExpressionEvaluationCore} from './calculator-expression-evaluation/view.tsx';
import {TrigonometricEquationSolvingTask, TrigonometricSolutionInterpretationTask} from './trigonometric-model-tasks.tsx';

const generator = new TrigonometricModelEquationsGenerator();
it.each(['sine', 'cosine', 'tangent'] as const)('keeps exact solving, numerical evaluation and contextual interpretation distinct for %s', family => {
    for (const relation of ['inverse-equation', 'numerical-value', 'solution-set'] as const) {
        const {data} = generator.generate({family, relation});
        for (const answer of [false, true]) {
            const solve = renderToStaticMarkup(<TrigonometricEquationSolvingTask data={data} answer={answer}/>);
            const evaluate = renderToStaticMarkup(<CalculatorExpressionEvaluationCore payload={{problem: {data, labels: [], type: 'arithmetic'},
                targetLabels: [], seed: 1, viewId: 'calculator-expression-evaluation', isSolutionView: answer}}/>);
            const interpret = renderToStaticMarkup(<TrigonometricSolutionInterpretationTask data={data} answer={answer}/>);
            expect(solve.includes('complete set of times')).toBe(answer);
            expect(solve).not.toContain('Scientific calculator');
            expect(evaluate).toContain('Record your calculator entry and angle mode');
            expect(evaluate.includes(data.calculator.entry)).toBe(answer);
            expect(interpret).toContain('Which times describe observed events?');
            expect(interpret.includes('before the observation starts')).toBe(answer);
        }
    }
});
