import {renderToStaticMarkup} from 'react-dom/server';
import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {FunctionGraphsGenerator} from '../../../../generators/algebra/function-graphs/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {extractConfig} from '../../../../lib/utils.ts';
import {spec as targets} from '../../../../spec/ccss/highschool-f-if.ts';
import {FunctionGraphTask} from '../function-graph-tasks.tsx';
import {FunctionValueEvaluationViewSchema} from './spec.ts';

it('evaluates an admissible input in the requested representation for each F-IF.A.2 target', () => {
    const evaluation = targets.filter(target => target.id.startsWith('F-IF.A.2-evaluate-function'));
    expect(evaluation).toHaveLength(3);
    for (const target of evaluation) {
        const {presentation} = extractConfig(FunctionValueEvaluationViewSchema, target.labels).config;
        expect(target.labels.includes(Area.NumericSubstitution)).toBe(presentation === 'formula');
        setSeed(188);
        const {data} = new FunctionGraphsGenerator().generate({relation: 'lookup'});
        const relation = data.relation;
        if (relation.kind !== 'lookup' || !presentation) throw new Error('Expected an evaluation problem.');
        const point = relation.rule.points.find(({x}) => x === relation.asked)!;
        const render = (answer: boolean) => renderToStaticMarkup(<FunctionGraphTask data={data} mode="Value"
            presentation={presentation} answer={answer}/>);
        expect(render(false)).toContain(`Find f(${point.x})`);
        expect(render(false)).not.toContain('f(x) = y =');
        const answer = render(true);
        expect(answer).toContain(`f(${point.x}) =`);
        expect(answer).toContain(presentation === 'formula'
            ? `${relation.rule.slope}(${point.x}) + (${relation.rule.intercept}) = ${point.y}`
            : `The ${presentation} gives the pair (${point.x}, ${point.y})`);
    }
});
