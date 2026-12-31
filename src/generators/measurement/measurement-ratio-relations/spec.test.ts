import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {extractConfig, generateWithLabels} from '../../../lib/utils.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {MeasurementRatioRelationsGenerator} from './generator.ts';
import {MeasurementRatioRelationsGeneratorSchema as schema, spec} from './spec.ts';
import {conversionRatioRangeProfiles, turnAngleRange} from './numeric-domain.ts';
import {spec as viewSpec} from '../../../visuals/views/measure/measure-ratio-conversion/spec.ts';

describe('measurement-ratio-relations capabilities', () => {
    it('selects only the degree-scale conversion profile when the target requests a turn', () => {
        const context = [Area.UnitConversion, Area.Angle, Scope.DegreeScale, Scope.FractionNumbers, Ability.ProcedureExecution];
        const [field] = normalizeSchemaChoices(schema, context, 'generator');
        expect(field?.alternatives).toHaveLength(1);
        const resolved = resolveSchemaChoices(schema, context, {range: field!.alternatives[0]!.labels});
        expect(resolved.config.range).toEqual(turnAngleRange);
        expect(extractConfig(schema, context).config.range).toEqual(turnAngleRange);
        expect(resolved.resolvedLabels).toEqual(expect.arrayContaining([Scope.ProperFractions, Scope.NumbersSmaller1000]));
        const facts = createLabelDependencyEvaluator().evaluate([...spec.generalLabels!, ...viewSpec.generalLabels!, ...resolved.resolvedLabels]);
        expect(facts.conflicts).toEqual([]);
        expect(facts.assessments.filter(item => item.status === 'missing')).toEqual([]);
        const [ordinary] = normalizeSchemaChoices(schema, [Area.UnitConversion], 'generator');
        expect(ordinary?.alternatives.every(({labels}) => !labels.includes(Scope.DegreeScale))).toBe(true);
    });

    it('resolves every finite canonical band with required multiplicative identity1 and no positive floor', () => {
        expect(spec.generalLabels).toContain(Scope.MultipleFramesOfReference);
        expect(conversionRatioRangeProfiles.map(({range}) => [range.min, range.max]))
            .toEqual([[0, 20], [0, 100], [0, 120], [0, 1000], [0, 10000], [0, 100000]]);
        const evaluator = createLabelDependencyEvaluator();
        for (const profile of conversionRatioRangeProfiles) {
            const resolvedLabels = [...profile.labels, Scope.RationalNumbers];
            expect(extractConfig(schema, profile.labels).config.range).toEqual(profile.range);
            expect(resolveSchemaChoices(schema, profile.labels, {range: resolvedLabels}).config.range).toEqual(profile.range);
            const result = evaluator.evaluate([...spec.generalLabels!, ...viewSpec.generalLabels!, ...resolvedLabels]);
            expect(result.errors).toEqual([]);
            expect(result.conflicts).toEqual([]);
            expect(result.assessments.filter(item => item.status === 'missing')).toEqual([]);
            expect(generateWithLabels(new MeasurementRatioRelationsGenerator(), profile.labels)!.labels).toEqual(resolvedLabels);
        }
        const problem = generateWithLabels(new MeasurementRatioRelationsGenerator(), [
            Area.UnitConversion, Area.RatioEquivalence, Scope.RationalNumbers,
            Ability.ProcedureExecution, Ability.ProcedureUnderstanding
        ])!;
        expect(problem.data.kind).toBe('measurement-ratio-relation');
    });

    it('keeps the symmetric relation independent of requested learner action', () => {
        setSeed(71);
        const execution = generateWithLabels(new MeasurementRatioRelationsGenerator(), [Scope.NumbersSmaller10000, Ability.ProcedureExecution]);
        setSeed(71);
        expect(generateWithLabels(new MeasurementRatioRelationsGenerator(), [Scope.NumbersSmaller10000, Ability.ProcedureUnderstanding])).toEqual(execution);
    });
});
