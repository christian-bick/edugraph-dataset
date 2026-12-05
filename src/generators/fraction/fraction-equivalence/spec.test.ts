import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {FractionEquivalenceGenerator} from './generator.ts';
import {equivalentNumberProfiles as profiles} from './profiles.ts';
import {FractionEquivalenceGeneratorSchema as schema, spec} from './spec.ts';

describe('proper-fraction equivalence choices', () => {
    it('resolves every admitted selection and classifies only its required operation', () => {
        expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
        expect(profiles.every(profile => profile.labels.includes(Scope.NonUnitFractions))).toBe(true);
        for (const profile of profiles) for (const proportional of [false, true]) {
            const scaling = proportional ? [Area.ProportionalScaling] : [];
            const config = resolveSchemaChoices(schema, scaling, {usesProportionalScaling: scaling, numberProfile: profile.labels});
            expect(config.config).toEqual({usesProportionalScaling: proportional, numberProfile: profile.value});
            const labels = [...spec.generalLabels, ...config.resolvedLabels, Scope.NumbersWithoutZero];
            const assessment = createLabelDependencyEvaluator().evaluate(labels).assessments.find(item => item.facet === 'operandCount');
            expect(assessment?.status).toBe(profile.value.mode === 'recognition' ? undefined : 'satisfied');
            expect(labels.includes(Scope.IntegerNumbers)).toBe(profile.value.mode !== 'recognition');
            expect(labels.includes(Scope.ImproperFractions)).toBe(profile.value.mode === 'unit-scaling');
        }
    });
    it('keeps explicit relationship requests tied to assessed operands', () => {
        for (const [label, expected] of [[Scope.CommonDenominator, [0]], [Scope.RelatedFractions, [0, 4, 6]]] as const) {
            const domain = normalizeSchemaChoices(schema, [label], 'generator').find(field => field.field === 'numberProfile')!;
            const indices = domain.alternatives.flatMap(({labels}) => {
                const profile = profiles.find(item => item.labels.every(label => labels.includes(label)) && item.labels.length === labels.length)!;
                expect(profile.value.mode).toBe('unit-scaling');
                return profile.value.candidateIndices;
            });
            expect(indices.sort()).toEqual(expected);
        }
        expect(generateWithLabels(new FractionEquivalenceGenerator(), [Scope.ThirdFractions])!.labels).toContain(Scope.ThirdFractions);
    });
});
