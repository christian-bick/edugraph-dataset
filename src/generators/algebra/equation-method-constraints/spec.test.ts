import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {spec as esa} from '../../../spec/kmk/secondary-esa.ts';
import {spec as msa} from '../../../spec/kmk/secondary-msa.ts';
import {spec as ahr} from '../../../spec/kmk/upper-secondary.ts';
import {isEquationMethodConstraintsProblem} from '../../../types/problem-guards/equation-method.ts';
import {spec as view} from '../../../visuals/views/operations/equation-method-choice/spec.ts';
import {EquationMethodConstraintsGenerator} from './generator.ts';
import {EquationMethodConstraintsGeneratorSchema, spec} from './spec.ts';

it('declares the mathematical role and supplies the same task contract across the three authored stages', () => {
    const targets = [...esa, ...msa, ...ahr].filter(({id}) => id.includes('-compare-methods~'));
    expect(targets).toHaveLength(3);
    expect(spec.generalLabels).toEqual([Area.AffineExpressionDependence, Area.EquationSolving, Scope.SingleVariable]);
    expect(view.generalLabels).toEqual([Ability.ProcedureApplicability, Ability.TextualArticulation]);
    expect(findSchemaFallbackContractIssues(EquationMethodConstraintsGeneratorSchema)).toEqual([]);
    for (const {labels} of targets) {
        expect(isEquationMethodConstraintsProblem(generateWithLabels(new EquationMethodConstraintsGenerator(), labels)?.data)).toBe(true);
    }
});
