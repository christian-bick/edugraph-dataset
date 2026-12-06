import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {SingleVariableAffineEquationsGenerator} from '../../../../generators/algebra/single-variable-affine-equations/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {SingleVariableAffineExercise} from '../single-variable-affine-rendering.tsx';

it('substitutes in the grouped original equation only when the solution is shown', () => {
    setSeed(42);
    const {data} = new SingleVariableAffineEquationsGenerator().generate({profile: 'solve', shape: 'both', rewrite: 'both'});
    const question = renderToStaticMarkup(<SingleVariableAffineExercise data={data} solved={false} />);
    const solution = renderToStaticMarkup(<SingleVariableAffineExercise data={data} solved />);
    expect(question).not.toContain('data-role="original-equation-check"');
    expect(solution).toContain('data-role="original-equation-check"');
    expect(solution).toContain('data-node-id="left-group"');
    for (const {occurrenceNodeId} of [...data.substitution!.left.replacements, ...data.substitution!.right.replacements]) {
        expect(solution).toContain('data-node-id="' + occurrenceNodeId + '"');
    }
});
