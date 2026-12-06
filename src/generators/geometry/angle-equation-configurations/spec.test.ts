import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {extractSchemaLabels, generateWithLabels} from '../../../lib/utils.ts';
import {AngleEquationConfigurationsGenerator} from './generator.ts';
import {AngleEquationConfigurationsGeneratorSchema, spec} from './spec.ts';

const relations = [
    [Area.SupplementaryAngles, 'supplementary'],
    [Area.ComplementaryAngles, 'complementary'],
    [Area.VerticalAngles, 'vertical'],
    [Area.AdjacentAngles, 'adjacent']
] as const;

describe('Grade 7 angle-equation labels', () => {
    it('owns exactly the mathematical claims for the new package', () => {
        expect(spec.generalLabels).toEqual([
            Area.AngleCalculation, Area.Equation, Area.EquationSolving, Area.UnknownVariable, Scope.MultiStep, Scope.DegreeScale
        ]);
        expect(extractSchemaLabels(AngleEquationConfigurationsGeneratorSchema)).toEqual(relations.map(([label]) => label));
    });

    it.each(relations)('resolves %s without importing legacy operation or ability labels', (label, profile) => {
        const stub = generateWithLabels(new AngleEquationConfigurationsGenerator(),
            [...spec.generalLabels, label, Ability.Formalization, Ability.ProcedureExecution]);
        expect(stub?.data.profile).toBe(profile);
        expect(stub?.labels).toEqual([label]);
    });
});
