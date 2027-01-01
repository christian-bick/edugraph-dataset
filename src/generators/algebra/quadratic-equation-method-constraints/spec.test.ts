import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {spec as msa} from '../../../spec/kmk/secondary-msa.ts';
import {spec as ahr} from '../../../spec/kmk/upper-secondary.ts';
import {isQuadraticEquationMethodConstraintsProblem} from '../../../types/problem-guards/quadratic-equation-method-constraints.ts';
import {QuadraticEquationMethodConstraintsGenerator} from './generator.ts';
import {QuadraticEquationMethodConstraintsGeneratorSchema as schema, spec} from './spec.ts';

it('declares quadratic math without changing the existing affine comparison module', () => {
    const targets = [...msa, ...ahr].filter(({id}) => id.includes('-compare-quadratic-methods~'));
    expect(targets).toHaveLength(2);
    expect(spec.generalLabels).toEqual([Area.QuadraticExpressionDependence, Area.EquationSolving, Scope.SingleVariable]);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const {labels} of targets) {
        expect(isQuadraticEquationMethodConstraintsProblem(generateWithLabels(new QuadraticEquationMethodConstraintsGenerator(), labels)?.data)).toBe(true);
    }
});
