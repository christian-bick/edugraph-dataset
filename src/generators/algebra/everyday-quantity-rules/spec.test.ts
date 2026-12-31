import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {EverydayQuantityRulesGenerator} from './generator.ts';
import {EverydayQuantityRulesGeneratorSchema as schema, spec} from './spec.ts';

describe('everyday dependence capability partition', () => {
    it('admits only the mathematical scaling profile for a request to scale a direct proportion', () => {
        const labels = [Area.NumericFunction, Area.DirectProportionalDependence, Area.ProportionalScaling,
            Scope.NumbersWithoutNegatives, Ability.ProcedureExecution];
        expect(normalizeSchemaChoices(schema, labels, 'generator')[0]?.alternatives.map(choice => choice.labels)).toEqual([
            [Area.DirectProportionalDependence, Area.ProportionalScaling]
        ]);
        const result = generateWithLabels(new EverydayQuantityRulesGenerator(), labels);
        expect(result?.data.scaling).toBeDefined();
        expect(result?.labels).toEqual(expect.arrayContaining([Area.DirectProportionalDependence, Area.ProportionalScaling]));
        expect(result?.labels).not.toContain(Ability.ProcedureExecution);
    });

    it('keeps ordinary paired mathematics independent of which view consumes it', () => {
        const labels = [Area.NumericFunction, Area.IndependentVariable, Area.DependentVariable];
        const generator = new EverydayQuantityRulesGenerator();
        expect(normalizeSchemaChoices(schema, labels, 'generator')[0]?.alternatives.map(choice => choice.labels)).toEqual([[]]);
        setSeed('everyday'); const reference = generateWithLabels(generator, labels);
        for (const ability of [Ability.ConceptClassification, Ability.TextualArticulation, Ability.Interpretation]) {
            setSeed('everyday');
            expect(generateWithLabels(generator, [...labels, ability])).toEqual(reference);
        }
        expect(reference?.data.scaling).toBeUndefined();
        expect(spec.generalLabels).toEqual(expect.arrayContaining([
            Area.IndependentVariable, Area.DependentVariable, Scope.IntegerNumbers, Scope.NumbersWithoutZero, Scope.NumbersSmaller100
        ]));
    });
});
